import { useRef, useState } from 'react';
import {
  Download,
  Upload,
  FileSpreadsheet,
  RefreshCw,
  Volume2,
  ShieldCheck,
  Trash2,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import type { Card } from '../types/models';
import {
  exportBackupPayload,
  exportCardsToAnkiCsv,
  importBackupPayload
} from '../adapters/storageAdapter';
import {
  clearLocalSyncConfig,
  loadLocalSyncConfig,
  saveLocalSyncConfig,
  syncWithPrivateGist
} from '../adapters/syncAdapter';
import {
  diagnoseOfflineVoices,
  speakText,
  type TtsDiagnosticResult
} from '../adapters/ttsAdapter';

interface SettingsScreenProps {
  cards: Card[];
  onDataChanged: () => void;
}

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function SettingsScreen({ cards, onDataChanged }: SettingsScreenProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [voiceDiag, setVoiceDiag] = useState<TtsDiagnosticResult | null>(null);
  const [checkingVoices, setCheckingVoices] = useState(false);

  const initialSync = loadLocalSyncConfig();
  const [gistToken, setGistToken] = useState(initialSync.gistToken);
  const [gistId, setGistId] = useState(initialSync.gistId);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | undefined>(initialSync.lastSyncedAt);
  const [syncing, setSyncing] = useState(false);

  const handleExportJson = async () => {
    try {
      const payload = await exportBackupPayload();
      const stamp = new Date().toISOString().slice(0, 10);
      downloadTextFile(`polios-backup-${stamp}.json`, JSON.stringify(payload, null, 2), 'application/json');
      setStatusMsg({
        type: 'ok',
        text: 'Copia JSON exportada correctamente (sin credenciales ni tokens).'
      });
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Error al exportar JSON.' });
    }
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const res = await importBackupPayload(parsed);
      onDataChanged();
      setStatusMsg({
        type: 'ok',
        text: `Copia restaurada: ${res.importedCards} tarjetas, ${res.importedObjectives} módulos y ${res.importedLogs} días.`
      });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'El archivo JSON no es válido.'
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleExportAnkiCsv = () => {
    const csv = exportCardsToAnkiCsv(cards);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadTextFile(`polios-anki-${stamp}.csv`, csv, 'text/csv;charset=utf-8');
    setStatusMsg({ type: 'ok', text: `Exportadas ${cards.length} tarjetas en formato CSV compatible con Anki.` });
  };

  const handleVoiceDiagnostic = async () => {
    setCheckingVoices(true);
    try {
      const res = await diagnoseOfflineVoices();
      setVoiceDiag(res);
    } finally {
      setCheckingVoices(false);
    }
  };

  const handleSync = async (forceDirection?: 'push' | 'pull') => {
    setSyncing(true);
    setStatusMsg(null);
    try {
      const cfg = { gistToken: gistToken.trim(), gistId: gistId.trim(), lastSyncedAt };
      saveLocalSyncConfig(cfg);
      const res = await syncWithPrivateGist(cfg, { forceDirection });
      setGistId(res.gistId);
      const refreshed = loadLocalSyncConfig();
      setLastSyncedAt(refreshed.lastSyncedAt);
      if (res.direction === 'pulled') {
        onDataChanged();
      }
      setStatusMsg({ type: 'ok', text: res.message });
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Error de sincronización.' });
    } finally {
      setSyncing(false);
    }
  };

  const handleClearSync = () => {
    clearLocalSyncConfig();
    setGistToken('');
    setGistId('');
    setLastSyncedAt(undefined);
    setStatusMsg({ type: 'ok', text: 'Token y Gist ID eliminados de este dispositivo.' });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-white">Ajustes, Backup y Sincronización</h1>
        <p className="text-xs text-slate-400">
          Tus datos viven al 100% en este dispositivo. Exporta copias locales o sincroniza PC ↔ Android mediante un Gist privado.
        </p>
      </div>

      {statusMsg && (
        <div
          className={`rounded-xl border p-3.5 text-xs flex items-start gap-2 ${
            statusMsg.type === 'ok'
              ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/50 border-rose-500/40 text-rose-200'
          }`}
        >
          {statusMsg.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Diagnóstico de voces offline */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white">Diagnóstico de voces offline</h2>
            <p className="text-xs text-slate-400">
              Comprueba si Inglés, Italiano y Francés están instalados para funcionar en modo avión.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleVoiceDiagnostic()}
          disabled={checkingVoices}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-bold text-white"
        >
          <Volume2 className="w-4 h-4" />
          {checkingVoices ? 'Comprobando motor de voz...' : 'Probar voces offline'}
        </button>

        {voiceDiag && (
          <div className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 space-y-3">
            <p className="text-xs text-slate-400">
              Motor detectado:{' '}
              <span className="font-bold text-slate-200">
                {voiceDiag.platform === 'capacitor-native' ? 'Android Nativo (Capacitor TTS)' : 'Navegador Web (SpeechSynthesis)'}
              </span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {voiceDiag.languages.map((l) => (
                <div
                  key={l.code}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-bold text-white">{l.label}</p>
                    <p className={l.detected ? 'text-emerald-400' : 'text-amber-300'}>
                      {l.detected ? 'Disponible' : 'No detectada'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void speakText(
                        l.code.startsWith('en')
                          ? 'Hello, your offline voice works.'
                          : l.code === 'it-IT'
                            ? 'Ciao, la voce italiana funziona.'
                            : 'Bonjour, la voix française fonctionne.',
                        l.code,
                        1.0
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold"
                  >
                    Oír
                  </button>
                </div>
              ))}
            </div>
            {voiceDiag.androidTip && (
              <p className="text-xs text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-lg p-2.5">
                {voiceDiag.androidTip}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Copia local JSON y exportación Anki CSV */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
        <h2 className="text-base font-bold text-white">Copia de seguridad local (1 clic)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => void handleExportJson()}
            className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white"
          >
            <Download className="w-4 h-4 text-emerald-400" /> Exportar JSON
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white"
          >
            <Upload className="w-4 h-4 text-indigo-400" /> Importar JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleImportJson(e)}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleExportAnkiCsv}
            className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white"
          >
            <FileSpreadsheet className="w-4 h-4 text-amber-400" /> Exportar CSV Anki
          </button>
        </div>
      </section>

      {/* Sincronización PC <-> Android con GitHub Gist privado */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white">Sincronización PC ↔ Android (GitHub Gist privado)</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Opcional. Introduce un Personal Access Token de GitHub con permiso exclusivo <code className="text-indigo-300">gist</code>.
            </p>
          </div>
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
        </div>

        <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/30 p-3 text-xs text-emerald-200">
          Privacidad garantizada: tu token se guarda únicamente en este dispositivo y <strong>nunca</strong> se incluye en el JSON exportado ni en el Gist. PoliOS compara fechas (<code className="text-emerald-100">updatedAt</code>) antes de sobrescribir.
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              GitHub Personal Access Token (permiso: gist)
            </label>
            <input
              type="password"
              value={gistToken}
              onChange={(e) => setGistToken(e.target.value)}
              placeholder="ghp_... o github_pat_..."
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Gist ID (déjalo vacío la primera vez para crearlo automáticamente)
            </label>
            <input
              type="text"
              value={gistId}
              onChange={(e) => setGistId(e.target.value)}
              placeholder="Se rellenará solo al sincronizar por primera vez"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {lastSyncedAt && (
            <p className="text-xs text-slate-400">
              Última sincronización: {new Date(lastSyncedAt).toLocaleString('es-ES')}
            </p>
          )}

          <button
            type="button"
            disabled={syncing || !gistToken.trim()}
            onClick={() => void handleSync()}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-extrabold text-white disabled:opacity-40"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Sincronizando...' : 'Sincronizar ahora (1 clic)'}
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={syncing || !gistToken.trim() || !gistId.trim()}
                onClick={() => void handleSync('push')}
                className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 disabled:opacity-40"
              >
                Forzar subida
              </button>
              <button
                type="button"
                disabled={syncing || !gistToken.trim() || !gistId.trim()}
                onClick={() => void handleSync('pull')}
                className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 disabled:opacity-40"
              >
                Forzar descarga
              </button>
            </div>
            {(gistToken || gistId) && (
              <button
                type="button"
                onClick={handleClearSync}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 text-xs font-semibold text-rose-300"
              >
                <Trash2 className="w-3.5 h-3.5" /> Borrar token local
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
