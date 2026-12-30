import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Unlock,
  Volume2,
  Search,
  ShieldAlert,
  Award,
  AlertTriangle
} from 'lucide-react';
import type { AppSettings, LanguageCode, Objective } from '../types/models';
import { db, isItalianB1Mastered } from '../adapters/storageAdapter';
import { speakText } from '../adapters/ttsAdapter';
import { ANTITANOL_TABLE, FALSE_FRIENDS, IT_PHONETIC_RULES } from '../data/seedShield';
import { DiagnosticPanel } from './DiagnosticPanel';

interface CurriculumScreenProps {
  settings: AppSettings;
  objectives: Objective[];
  frenchUnlocked: boolean;
  initialSubTab?: 'map' | 'phonetics' | 'shield' | 'diagnostics';
  onDataChanged: () => void;
}

export function CurriculumScreen({
  settings,
  objectives,
  frenchUnlocked,
  initialSubTab = 'map',
  onDataChanged
}: CurriculumScreenProps) {
  const [subTab, setSubTab] = useState<'map' | 'phonetics' | 'shield' | 'diagnostics'>(initialSubTab);
  const [langFilter, setLangFilter] = useState<LanguageCode>('it');
  const [searchQuery, setSearchQuery] = useState('');
  const [pairFilter, setPairFilter] = useState<'ALL' | 'ES-IT' | 'IT-FR' | 'ES-FR'>('ALL');
  const [confirmManualUnlock, setConfirmManualUnlock] = useState(false);

  const italianMastered = useMemo(() => isItalianB1Mastered(objectives), [objectives]);

  const phaseStats = useMemo(() => {
    const calc = (phase: 1 | 2 | 3) => {
      const list = objectives.filter((o) => o.phase === phase);
      const done = list.filter((o) => o.status === 'mastered').length;
      return { done, total: list.length, pct: list.length ? Math.round((done / list.length) * 100) : 0 };
    };
    return { p1: calc(1), p2: calc(2), p3: calc(3) };
  }, [objectives]);

  const filteredObjectives = useMemo(
    () =>
      objectives
        .filter((o) => o.lang === langFilter)
        .sort((a, b) => a.moduleOrder - b.moduleOrder),
    [objectives, langFilter]
  );

  const filteredFalseFriends = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FALSE_FRIENDS.filter((item) => {
      if (pairFilter !== 'ALL' && item.pair !== pairFilter) return false;
      if (!q) return true;
      return (
        item.wordA.toLowerCase().includes(q) ||
        item.trapWord.toLowerCase().includes(q) ||
        item.actualMeaning.toLowerCase().includes(q) ||
        item.naturalAlternative.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, pairFilter]);

  const toggleRubricItem = async (obj: Objective, idx: number) => {
    const nextChecked = obj.checkedRubric.map((v, i) => (i === idx ? !v : v));
    const allChecked = nextChecked.every(Boolean);
    const nowIso = new Date().toISOString();

    await db.objectives.update(obj.id, {
      checkedRubric: nextChecked,
      // Si se desmarca un criterio, vuelve a pending
      status: allChecked ? obj.status : 'pending',
      updatedAt: nowIso
    });

    const refreshed = await db.objectives.toArray();
    await db.settings.update('singleton', {
      frenchUnlockedByMastery: isItalianB1Mastered(refreshed),
      updatedAt: nowIso
    });
    onDataChanged();
  };

  const validateMasteryGate = async (obj: Objective) => {
    if (!obj.checkedRubric.every(Boolean)) return;
    const nowIso = new Date().toISOString();
    await db.objectives.update(obj.id, {
      status: 'mastered',
      masteredAt: nowIso,
      updatedAt: nowIso
    });
    const refreshed = await db.objectives.toArray();
    await db.settings.update('singleton', {
      frenchUnlockedByMastery: isItalianB1Mastered(refreshed),
      updatedAt: nowIso
    });
    onDataChanged();
  };

  const toggleFrenchManualUnlock = async (enable: boolean) => {
    await db.settings.update('singleton', {
      frenchManualUnlock: enable,
      updatedAt: new Date().toISOString()
    });
    setConfirmManualUnlock(false);
    onDataChanged();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-white">Mapa Curricular y Escudo</h1>
        <p className="text-xs text-slate-400">
          Puertas de Dominio M0–M5, guía fonética italiana y buscador de falsos amigos ES/IT/FR.
        </p>
      </div>

      {/* Sub-pestañas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
        {(
          [
            { id: 'map', label: 'Mapa y Retos' },
            { id: 'phonetics', label: 'Fonética IT' },
            { id: 'shield', label: 'Escudo ES/IT/FR' },
            { id: 'diagnostics', label: 'Diagnósticos' }
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`py-2 px-2 rounded-lg text-xs font-bold transition ${
              subTab === tab.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === 'map' && (
        <div className="space-y-4">
          {/* Progreso por Fases 1, 2 y 3 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { title: 'Fase 1: Base Dual', sub: 'EN M0-M3 + IT M0-M2', stat: phaseStats.p1, color: 'bg-emerald-500' },
              { title: 'Fase 2: Nivel B1', sub: 'EN B1+ + IT B1', stat: phaseStats.p2, color: 'bg-amber-400' },
              {
                title: 'Fase 3: Francés',
                sub: frenchUnlocked ? 'Desbloqueado' : 'Congelado hasta IT B1',
                stat: phaseStats.p3,
                color: 'bg-sky-400'
              }
            ].map((p) => (
              <div key={p.title} className="rounded-xl border border-slate-800 bg-slate-900 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-white">{p.title}</p>
                  <span className="text-xs font-extrabold text-slate-300">
                    {p.stat.done}/{p.stat.total}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">{p.sub}</p>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className={`h-full ${p.color} transition-all`} style={{ width: `${p.stat.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Selector de carril */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
            {(
              [
                { code: 'en', label: 'Inglés (M0–M5)' },
                { code: 'it', label: 'Italiano (M0–M5)' },
                { code: 'fr', label: 'Francés (M0–M5)' }
              ] as const
            ).map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLangFilter(item.code)}
                className={`py-2 px-2 rounded-lg text-xs font-bold transition ${
                  langFilter === item.code ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Puerta de desbloqueo de Francés */}
          {langFilter === 'fr' && (
            <div className="rounded-2xl border border-sky-500/30 bg-sky-950/20 p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  {frenchUnlocked ? (
                    <Unlock className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                  ) : (
                    <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  )}
                  <div className="text-xs space-y-1">
                    <p className="text-sm font-bold text-white">
                      {italianMastered
                        ? '¡Italiano B1 acreditado! Francés desbloqueado oficialmente.'
                        : settings.frenchManualUnlock
                          ? 'Francés desbloqueado manualmente (modo bajo aviso)'
                          : 'Francés bloqueado pedagógicamente hasta acreditar Italiano B1'}
                    </p>
                    <p className="text-slate-300">
                      Separar Italiano (A0→B1) y Francés evita mezclar vocabulario y gramática entre dos lenguas romances cercanas.
                    </p>
                  </div>
                </div>
              </div>

              {!italianMastered && (
                <div className="pt-1">
                  {!settings.frenchManualUnlock ? (
                    !confirmManualUnlock ? (
                      <button
                        type="button"
                        onClick={() => setConfirmManualUnlock(true)}
                        className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-amber-300 border border-amber-500/30"
                      >
                        Desbloquear Francés manualmente (bajo aviso)
                      </button>
                    ) : (
                      <div className="rounded-xl bg-amber-950/50 border border-amber-500/40 p-3 space-y-2">
                        <p className="text-xs text-amber-200 flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                          Aviso pedagógico: estudiar Francés antes de consolidar Italiano B1 aumenta la interferencia. ¿Confirmas el desbloqueo manual?
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => void toggleFrenchManualUnlock(true)}
                            className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold"
                          >
                            Sí, desbloquear ahora
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmManualUnlock(false)}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs font-bold"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )
                  ) : (
                    <button
                      type="button"
                      onClick={() => void toggleFrenchManualUnlock(false)}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300"
                    >
                      Volver a congelar Francés hasta Italiano B1
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Lista de Módulos M0..M5 con Puertas de Dominio */}
          <div className="space-y-3">
            {filteredObjectives.map((obj) => {
              const allChecked = obj.checkedRubric.every(Boolean);
              const isMastered = obj.status === 'mastered';
              const isLockedFrench = obj.lang === 'fr' && !frenchUnlocked;

              return (
                <div
                  key={obj.id}
                  className={`rounded-2xl border p-4 space-y-3 ${
                    isMastered
                      ? 'border-emerald-500/40 bg-emerald-950/15'
                      : 'border-slate-800 bg-slate-900/80'
                  } ${isLockedFrench ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                        {obj.moduleId.toUpperCase()} · Fase {obj.phase}
                      </span>
                      <h3 className="text-base font-bold text-white mt-0.5">{obj.title}</h3>
                      <p className="text-xs text-slate-300 mt-1">{obj.communicativeGoal}</p>
                    </div>
                    {isMastered ? (
                      <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                        <Award className="w-3.5 h-3.5" /> Dominado
                      </span>
                    ) : (
                      <span className="shrink-0 px-2.5 py-1 rounded-full bg-slate-800 text-slate-400 text-xs font-semibold">
                        Pendiente
                      </span>
                    )}
                  </div>

                  <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 space-y-2">
                    <p className="text-xs font-bold text-amber-300">Reto de Salida (Puerta de Dominio):</p>
                    <p className="text-xs text-slate-200">{obj.exitChallenge}</p>

                    <div className="space-y-1.5 pt-2">
                      {obj.rubricChecklist.map((criterion, idx) => (
                        <label
                          key={criterion}
                          className={`flex items-start gap-2.5 text-xs cursor-pointer select-none ${
                            isLockedFrench ? 'pointer-events-none' : ''
                          }`}
                        >
                          <input
                            type="checkbox"
                            disabled={isLockedFrench}
                            checked={Boolean(obj.checkedRubric[idx])}
                            onChange={() => void toggleRubricItem(obj, idx)}
                            className="mt-0.5 w-4 h-4 rounded accent-emerald-500 shrink-0"
                          />
                          <span className={obj.checkedRubric[idx] ? 'text-emerald-200 line-through opacity-80' : 'text-slate-300'}>
                            {criterion}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {!isLockedFrench && !isMastered && (
                    <button
                      type="button"
                      disabled={!allChecked}
                      onClick={() => void validateMasteryGate(obj)}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-extrabold text-white disabled:opacity-40 disabled:bg-slate-800 disabled:text-slate-400 flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {allChecked
                        ? 'Validar Reto de Salida y marcar módulo Dominado'
                        : 'Marca los 3 criterios de la rúbrica para abrir la puerta'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'phonetics' && (
        <div className="space-y-3">
          <p className="text-xs text-slate-400">
            Pulsa cualquier palabra para escucharla en italiano real (<code className="text-indigo-300">it-IT</code>).
          </p>
          {IT_PHONETIC_RULES.map((rule) => (
            <div key={rule.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
              <div>
                <span className="text-xs font-bold text-amber-300">{rule.pattern}</span>
                <h3 className="text-base font-bold text-white mt-0.5">{rule.title}</h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{rule.ruleEs}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {rule.examples.map((ex) => (
                  <button
                    key={ex.word}
                    type="button"
                    onClick={() => void speakText(ex.word, 'it-IT', 0.85)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 hover:border-indigo-400 text-left transition"
                  >
                    <Volume2 className="w-4 h-4 text-indigo-400 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-white">{ex.word}</p>
                      <p className="text-[11px] text-slate-400">{ex.tip}</p>
                    </div>
                  </button>
                ))}
              </div>
              {rule.contrastPair && (
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-amber-300">Par mínimo:</span>
                  <button
                    type="button"
                    onClick={() => void speakText(rule.contrastPair!.a, 'it-IT', 0.85)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold inline-flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                    {rule.contrastPair.a} ({rule.contrastPair.meaningA})
                  </button>
                  <span className="text-slate-400">vs.</span>
                  <button
                    type="button"
                    onClick={() => void speakText(rule.contrastPair!.b, 'it-IT', 0.85)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold inline-flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                    {rule.contrastPair.b} ({rule.contrastPair.meaningB})
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {subTab === 'shield' && (
        <div className="space-y-5">
          {/* Tabla Anti-Itañol vs Italiano Natural */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              <h2 className="text-base font-bold text-white">Tabla Anti-Itañol vs. Italiano Natural</h2>
            </div>
            <div className="space-y-2">
              {ANTITANOL_TABLE.map((row) => (
                <div
                  key={row.id}
                  className="rounded-xl bg-slate-950 border border-slate-800 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <p className="text-xs text-slate-400">{row.intentEs}</p>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="line-through text-rose-400 font-semibold">{row.itanolTrap}</span>
                      <span className="text-slate-500">→</span>
                      <span className="text-emerald-300 font-bold">{row.italianNatural}</span>
                    </div>
                    <p className="text-[11px] text-slate-400">{row.why}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void speakText(row.italianNatural, 'it-IT', 0.9)}
                    className="self-start sm:self-center p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300"
                    title="Escuchar en italiano"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Buscador de falsos amigos ES/IT/FR */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
            <h2 className="text-base font-bold text-white">Buscador de Falsos Amigos (ES / IT / FR)</h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Busca: salir, burro, fermer, magasin..."
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800">
                {(['ALL', 'ES-IT', 'IT-FR', 'ES-FR'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPairFilter(p)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold ${
                      pairFilter === p ? 'bg-indigo-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    {p === 'ALL' ? 'Todos' : p}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {filteredFalseFriends.map((item) => (
                <div key={item.id} className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300">
                      {item.pair}
                    </span>
                    <button
                      type="button"
                      onClick={() => void speakText(item.exampleSentence, item.ttsLang, 0.92)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-indigo-300 hover:text-indigo-200"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Escuchar ejemplo
                    </button>
                  </div>
                  <p className="text-sm text-white font-bold">
                    <span className="text-rose-300">{item.trapWord}</span> = {item.actualMeaning}{' '}
                    <span className="text-slate-400 font-normal">(no confundir con {item.wordA})</span>
                  </p>
                  <p className="text-xs text-emerald-300">Alternativa natural: {item.naturalAlternative}</p>
                  <p className="text-xs text-slate-400 italic">«{item.exampleSentence}»</p>
                </div>
              ))}
              {filteredFalseFriends.length === 0 && (
                <p className="text-xs text-slate-400 text-center py-4">No se encontraron coincidencias.</p>
              )}
            </div>
          </section>
        </div>
      )}

      {subTab === 'diagnostics' && (
        <div className="space-y-6">
          <DiagnosticPanel lang="en" settings={settings} onUpdated={onDataChanged} />
          {frenchUnlocked ? (
            <DiagnosticPanel lang="fr" settings={settings} onUpdated={onDataChanged} />
          ) : (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-400 flex items-center gap-3">
              <Lock className="w-5 h-5 text-slate-500 shrink-0" />
              <span>El diagnóstico de reactivación de Francés se abrirá al desbloquear la Fase 3.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
