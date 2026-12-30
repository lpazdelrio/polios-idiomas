import Dexie, { type Table } from 'dexie';
import type {
  AppSettings,
  BackupPayload,
  Card,
  DailyLog,
  FrictionNote,
  LanguageCode,
  Objective,
  ShadowingTake
} from '../types/models';
import { createInitialFsrsState } from '../services/fsrsService';

export class PoliOSDatabase extends Dexie {
  cards!: Table<Card, string>;
  dailyLogs!: Table<DailyLog, string>;
  objectives!: Table<Objective, string>;
  frictionNotes!: Table<FrictionNote, string>;
  shadowingTakes!: Table<ShadowingTake, string>;
  settings!: Table<AppSettings, string>;

  constructor(name = 'PoliOS_DB_v1') {
    super(name);
    this.version(1).stores({
      cards: 'id, lang, moduleId, type, fsrs.due, updatedAt',
      dailyLogs: 'date, updatedAt',
      objectives: 'id, lang, moduleId, phase, status, updatedAt',
      frictionNotes: 'id, lang, createdAt, convertedToCardId',
      shadowingTakes: 'id, cardId, lang, expiresAt, createdAt',
      settings: 'id'
    });
  }
}

export const db = new PoliOSDatabase();

export const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultSettings(now: Date = new Date()): AppSettings {
  return {
    id: 'singleton',
    dailyMode: 'standard_80',
    englishAccent: 'en-US',
    frenchManualUnlock: false,
    frenchUnlockedByMastery: false,
    diagnosticsCompleted: {
      en: false,
      fr: false
    },
    diagnosticScores: {},
    updatedAt: now.toISOString()
  };
}

/**
 * Determina si Italiano B1 (todos los objetivos de Italiano M0..M5) está dominado.
 */
export function isItalianB1Mastered(objectives: Objective[]): boolean {
  const italianObjectives = objectives.filter((o) => o.lang === 'it');
  if (italianObjectives.length === 0) return false;
  return italianObjectives.every((o) => o.status === 'mastered');
}

/**
 * Determina si Francés está desbloqueado (por dominio de Italiano B1 o por interruptor manual).
 */
export function isFrenchUnlocked(settings: AppSettings, objectives: Objective[]): boolean {
  return isItalianB1Mastered(objectives) || settings.frenchUnlockedByMastery || settings.frenchManualUnlock;
}

/**
 * Purga automática de grabaciones de Shadowing expiradas (> 7 días).
 */
export async function purgeExpiredShadowingTakes(
  database: PoliOSDatabase = db,
  now: Date = new Date()
): Promise<number> {
  const nowIso = now.toISOString();
  const expired = await database.shadowingTakes.where('expiresAt').belowOrEqual(nowIso).toArray();
  if (expired.length > 0) {
    await database.shadowingTakes.bulkDelete(expired.map((t) => t.id));
  }
  return expired.length;
}

/**
 * Obtiene la fecha más reciente de modificación del estado sincronizable.
 */
export async function computeLatestUpdatedAt(database: PoliOSDatabase = db): Promise<string> {
  const [settings, cards, logs, objectives, frictions] = await Promise.all([
    database.settings.get('singleton'),
    database.cards.toArray(),
    database.dailyLogs.toArray(),
    database.objectives.toArray(),
    database.frictionNotes.toArray()
  ]);

  const timestamps: string[] = [];
  if (settings?.updatedAt) timestamps.push(settings.updatedAt);
  for (const c of cards) timestamps.push(c.updatedAt);
  for (const l of logs) timestamps.push(l.updatedAt);
  for (const o of objectives) timestamps.push(o.updatedAt);
  for (const f of frictions) timestamps.push(f.updatedAt);

  if (timestamps.length === 0) return new Date(0).toISOString();
  timestamps.sort();
  return timestamps[timestamps.length - 1];
}

/**
 * Exporta una copia de seguridad JSON completa.
 * GARANTÍA DE SEGURIDAD: solo serializa tablas de IndexedDB; NUNCA incluye tokens ni claves de localStorage.
 */
export async function exportBackupPayload(database: PoliOSDatabase = db): Promise<BackupPayload> {
  const [settings, cards, dailyLogs, objectives, frictionNotes] = await Promise.all([
    database.settings.get('singleton'),
    database.cards.toArray(),
    database.dailyLogs.toArray(),
    database.objectives.toArray(),
    database.frictionNotes.toArray()
  ]);

  const safeSettings = settings ?? createDefaultSettings();
  const updatedAt = await computeLatestUpdatedAt(database);

  return {
    schemaVersion: 1,
    appName: 'PoliOS',
    exportedAt: new Date().toISOString(),
    updatedAt,
    settings: {
      id: 'singleton',
      dailyMode: safeSettings.dailyMode,
      englishAccent: safeSettings.englishAccent,
      frenchManualUnlock: safeSettings.frenchManualUnlock,
      frenchUnlockedByMastery: safeSettings.frenchUnlockedByMastery,
      diagnosticsCompleted: { ...safeSettings.diagnosticsCompleted },
      diagnosticScores: { ...safeSettings.diagnosticScores },
      updatedAt: safeSettings.updatedAt
    },
    cards,
    dailyLogs,
    objectives,
    frictionNotes
  };
}

/**
 * Valida e importa un BackupPayload JSON en IndexedDB de forma atómica.
 */
export async function importBackupPayload(
  payload: unknown,
  database: PoliOSDatabase = db
): Promise<{ importedCards: number; importedObjectives: number; importedLogs: number }> {
  if (!payload || typeof payload !== 'object') {
    throw new Error('El archivo de copia no es un JSON válido.');
  }
  const data = payload as Partial<BackupPayload>;
  if (data.appName !== 'PoliOS' || data.schemaVersion !== 1) {
    throw new Error('El archivo no corresponde a una copia compatible de PoliOS (v1).');
  }
  if (!Array.isArray(data.cards) || !Array.isArray(data.objectives) || !Array.isArray(data.dailyLogs)) {
    throw new Error('La copia de seguridad está incompleta.');
  }

  const cleanSettings: AppSettings = {
    ...createDefaultSettings(),
    ...(data.settings ?? {}),
    id: 'singleton'
  };
  // Recalcular desbloqueo por dominio al importar
  cleanSettings.frenchUnlockedByMastery = isItalianB1Mastered(data.objectives);

  await database.transaction(
    'rw',
    [database.settings, database.cards, database.dailyLogs, database.objectives, database.frictionNotes],
    async () => {
      await database.settings.clear();
      await database.cards.clear();
      await database.dailyLogs.clear();
      await database.objectives.clear();
      await database.frictionNotes.clear();

      await database.settings.put(cleanSettings);
      if (data.cards!.length > 0) await database.cards.bulkPut(data.cards!);
      if (data.dailyLogs!.length > 0) await database.dailyLogs.bulkPut(data.dailyLogs!);
      if (data.objectives!.length > 0) await database.objectives.bulkPut(data.objectives!);
      if (Array.isArray(data.frictionNotes) && data.frictionNotes.length > 0) {
        await database.frictionNotes.bulkPut(data.frictionNotes);
      }
    }
  );

  return {
    importedCards: data.cards.length,
    importedObjectives: data.objectives.length,
    importedLogs: data.dailyLogs.length
  };
}

/**
 * Convierte una nota de fricción en tarjeta SRS en 1 toque.
 */
export async function convertFrictionToCard(
  note: FrictionNote,
  database: PoliOSDatabase = db,
  now: Date = new Date()
): Promise<Card> {
  const ttsLang = note.lang === 'en' ? 'en-US' : note.lang === 'it' ? 'it-IT' : 'fr-FR';
  const nowIso = now.toISOString();
  const cardId = `friction-${note.lang}-${now.getTime()}`;

  const newCard: Card = {
    id: cardId,
    lang: note.lang,
    moduleId: `${note.lang}-friction`,
    type: 'friction',
    prompt: note.text,
    answer: note.translationEs?.trim() || note.text,
    fullSentence: note.text,
    translationEs: note.translationEs?.trim() || 'Nota capturada en sesión (añade traducción si lo necesitas)',
    trapWarning: note.context?.trim() || undefined,
    ttsLang,
    fsrs: createInitialFsrsState(now),
    createdAt: nowIso,
    updatedAt: nowIso
  };

  await database.transaction('rw', [database.cards, database.frictionNotes], async () => {
    await database.cards.put(newCard);
    await database.frictionNotes.update(note.id, {
      convertedToCardId: cardId,
      updatedAt: nowIso
    });
  });

  return newCard;
}

/**
 * Exporta las tarjetas a CSV compatible con Anki (separado por comas y comillas escapadas).
 */
export function exportCardsToAnkiCsv(cards: Card[]): string {
  const escapeCsv = (value: string | undefined): string => {
    const str = (value ?? '').replace(/\r?\n/g, ' ');
    return `"${str.replace(/"/g, '""')}"`;
  };

  const header = ['Front', 'Back', 'FullSentence', 'TrapWarning', 'Tags'].join(',');
  const rows = cards.map((card) => {
    const front = card.prompt.replace(/\{\{(.*?)\}\}/g, '[...]');
    const back = `${card.answer} — ${card.translationEs}`;
    const tags = `PoliOS ${card.lang} ${card.moduleId}`;
    return [
      escapeCsv(front),
      escapeCsv(back),
      escapeCsv(card.fullSentence),
      escapeCsv(card.trapWarning ?? ''),
      escapeCsv(tags)
    ].join(',');
  });

  return [header, ...rows].join('\n');
}

/**
 * Calcula la racha consecutiva de días con al menos un bloque o repaso registrado.
 */
export function calculateStreak(logs: DailyLog[], today: Date = new Date()): number {
  const activeDates = new Set(
    logs
      .filter(
        (l) =>
          l.blocks.enCompleted ||
          l.blocks.itCompleted ||
          l.blocks.frCompleted ||
          l.blocks.timer321Done ||
          l.blocks.reviewsCount > 0
      )
      .map((l) => l.date)
  );

  let streak = 0;
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  // Si hoy aún no se ha completado nada, permitimos contar desde ayer para no romper la racha en curso
  if (!activeDates.has(getTodayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (activeDates.has(getTodayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export async function getOrCreateTodayLog(
  modeFallback: 'standard_80' | 'minimum_40' = 'standard_80',
  database: PoliOSDatabase = db
): Promise<DailyLog> {
  const today = getTodayKey();
  const existing = await database.dailyLogs.get(today);
  if (existing) return existing;

  const created: DailyLog = {
    date: today,
    mode: modeFallback,
    blocks: {
      enCompleted: false,
      itCompleted: false,
      frCompleted: false,
      timer321Done: false,
      reviewsCount: 0
    },
    updatedAt: new Date().toISOString()
  };
  await database.dailyLogs.put(created);
  return created;
}

export async function saveShadowingTake(
  cardId: string,
  lang: LanguageCode,
  sentence: string,
  audioBlob: Blob,
  durationMs: number,
  database: PoliOSDatabase = db,
  now: Date = new Date()
): Promise<ShadowingTake> {
  const take: ShadowingTake = {
    id: `take-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    cardId,
    lang,
    sentence,
    mimeType: audioBlob.type || 'audio/webm',
    audioBlob,
    durationMs,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + SEVEN_DAYS_MS).toISOString()
  };
  await database.shadowingTakes.put(take);
  return take;
}
