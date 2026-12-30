import type { BackupPayload, SyncConfigLocal } from '../types/models';
import {
  computeLatestUpdatedAt,
  db,
  exportBackupPayload,
  importBackupPayload,
  type PoliOSDatabase
} from './storageAdapter';

const SYNC_STORAGE_KEY = 'polios_local_gist_config_v1';
const GIST_FILENAME = 'polios-backup.json';

export function loadLocalSyncConfig(): SyncConfigLocal {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { gistToken: '', gistId: '' };
  }
  try {
    const raw = window.localStorage.getItem(SYNC_STORAGE_KEY);
    if (!raw) return { gistToken: '', gistId: '' };
    const parsed = JSON.parse(raw) as Partial<SyncConfigLocal>;
    return {
      gistToken: typeof parsed.gistToken === 'string' ? parsed.gistToken : '',
      gistId: typeof parsed.gistId === 'string' ? parsed.gistId : '',
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : undefined
    };
  } catch {
    return { gistToken: '', gistId: '' };
  }
}

export function saveLocalSyncConfig(config: SyncConfigLocal): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify(config));
}

export function clearLocalSyncConfig(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  window.localStorage.removeItem(SYNC_STORAGE_KEY);
}

export interface SyncActionResult {
  direction: 'pushed' | 'pulled' | 'noop' | 'conflict_needs_confirm';
  gistId: string;
  message: string;
  remoteUpdatedAt?: string;
  localUpdatedAt?: string;
  remotePayload?: BackupPayload;
}

/**
 * Sincroniza el estado local con un GitHub Gist privado comparando fechas updatedAt.
 * Nunca guarda el token en IndexedDB ni en el contenido del Gist.
 */
export async function syncWithPrivateGist(
  config: SyncConfigLocal,
  options: { forceDirection?: 'push' | 'pull'; database?: PoliOSDatabase } = {}
): Promise<SyncActionResult> {
  const token = config.gistToken.trim();
  if (!token) {
    throw new Error('Introduce primero tu Personal Access Token de GitHub (con permiso exclusivo "gist").');
  }

  const database = options.database ?? db;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  };

  const localPayload = await exportBackupPayload(database);
  const localUpdatedAt = await computeLatestUpdatedAt(database);
  const gistId = config.gistId.trim();

  // Si aún no hay Gist creado, creamos uno nuevo privado
  if (!gistId) {
    const createRes = await fetch('https://api.github.com/gists', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        description: 'PoliOS — Copia privada sincronizada (sin credenciales)',
        public: false,
        files: {
          [GIST_FILENAME]: {
            content: JSON.stringify(localPayload, null, 2)
          }
        }
      })
    });

    if (!createRes.ok) {
      throw new Error(`No se pudo crear el Gist privado (HTTP ${createRes.status}). Revisa que el token tenga permiso "gist".`);
    }

    const created = (await createRes.json()) as { id: string };
    const nowIso = new Date().toISOString();
    saveLocalSyncConfig({ gistToken: token, gistId: created.id, lastSyncedAt: nowIso });
    return {
      direction: 'pushed',
      gistId: created.id,
      localUpdatedAt,
      message: 'Gist privado creado y datos subidos correctamente. Copia el Gist ID en tu otro dispositivo.'
    };
  }

  // Leer Gist existente para comparar updatedAt antes de sobrescribir
  const getRes = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
    method: 'GET',
    headers
  });

  if (!getRes.ok) {
    throw new Error(`No se pudo leer el Gist (${getRes.status}). Verifica el Gist ID y el token.`);
  }

  const gistJson = (await getRes.json()) as {
    files?: Record<string, { content?: string }>;
  };

  const fileContent = gistJson.files?.[GIST_FILENAME]?.content;
  let remotePayload: BackupPayload | null = null;
  if (fileContent) {
    try {
      remotePayload = JSON.parse(fileContent) as BackupPayload;
    } catch {
      remotePayload = null;
    }
  }

  const remoteUpdatedAt = remotePayload?.updatedAt ?? new Date(0).toISOString();
  const localTime = new Date(localUpdatedAt).getTime();
  const remoteTime = new Date(remoteUpdatedAt).getTime();

  // Si no se fuerza dirección y el remoto es más reciente que el local, descargamos o avisamos
  if (!options.forceDirection) {
    if (remotePayload && remoteTime > localTime) {
      await importBackupPayload(remotePayload, database);
      saveLocalSyncConfig({ gistToken: token, gistId, lastSyncedAt: new Date().toISOString() });
      return {
        direction: 'pulled',
        gistId,
        localUpdatedAt,
        remoteUpdatedAt,
        message: 'La nube tenía cambios más recientes. Se han descargado y aplicado a este dispositivo.'
      };
    }

    if (remotePayload && remoteTime === localTime) {
      saveLocalSyncConfig({ gistToken: token, gistId, lastSyncedAt: new Date().toISOString() });
      return {
        direction: 'noop',
        gistId,
        localUpdatedAt,
        remoteUpdatedAt,
        message: 'Este dispositivo y tu Gist privado ya estaban sincronizados.'
      };
    }
  }

  if (options.forceDirection === 'pull') {
    if (!remotePayload) {
      throw new Error('El Gist no contiene una copia válida de PoliOS.');
    }
    await importBackupPayload(remotePayload, database);
    saveLocalSyncConfig({ gistToken: token, gistId, lastSyncedAt: new Date().toISOString() });
    return {
      direction: 'pulled',
      gistId,
      localUpdatedAt,
      remoteUpdatedAt,
      message: 'Copia descargada desde tu Gist privado.'
    };
  }

  // Subir (push) local -> Gist
  const patchRes = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(localPayload, null, 2)
        }
      }
    })
  });

  if (!patchRes.ok) {
    throw new Error(`No se pudo actualizar el Gist (HTTP ${patchRes.status}).`);
  }

  saveLocalSyncConfig({ gistToken: token, gistId, lastSyncedAt: new Date().toISOString() });
  return {
    direction: 'pushed',
    gistId,
    localUpdatedAt,
    remoteUpdatedAt,
    message: 'Cambios locales subidos a tu Gist privado correctamente.'
  };
}
