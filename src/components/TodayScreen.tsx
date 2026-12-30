import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Circle,
  Timer,
  ArrowRight,
  Lock,
  Sparkles,
  BookOpen
} from 'lucide-react';
import type { AppSettings, Card, DailyLog, DailyMode, LanguageCode } from '../types/models';
import { db, getTodayKey } from '../adapters/storageAdapter';
import { isCardDue } from '../services/fsrsService';
import { TOPICS_321 } from '../data/seedEnglish';
import { playCompleteChime, playRoundChime } from '../services/soundService';

interface TodayScreenProps {
  settings: AppSettings;
  todayLog: DailyLog;
  streak: number;
  cards: Card[];
  frenchUnlocked: boolean;
  onStartStudy: (lang: LanguageCode) => void;
  onOpenDiagnostics: () => void;
  onDataChanged: () => void;
}

const ROUNDS_SECONDS = [180, 120, 60] as const;

export function TodayScreen({
  settings,
  todayLog,
  streak,
  cards,
  frenchUnlocked,
  onStartStudy,
  onOpenDiagnostics,
  onDataChanged
}: TodayScreenProps) {
  // Estado del Cronómetro 3-2-1
  const [roundIdx, setRoundIdx] = useState<0 | 1 | 2>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(ROUNDS_SECONDS[0]);
  const [running, setRunning] = useState(false);
  const [topicIdx, setTopicIdx] = useState(0);
  const timerRef = useRef<number | null>(null);

  const availableTopics = useMemo(
    () => TOPICS_321.filter((t) => t.lang !== 'fr' || frenchUnlocked),
    [frenchUnlocked]
  );
  const currentTopic = availableTopics[topicIdx % availableTopics.length] ?? TOPICS_321[0];

  const dueCounts = useMemo(() => {
    const now = new Date();
    return {
      en: cards.filter((c) => c.lang === 'en' && isCardDue(c, now)).length,
      it: cards.filter((c) => c.lang === 'it' && isCardDue(c, now)).length,
      fr: cards.filter((c) => c.lang === 'fr' && isCardDue(c, now)).length
    };
  }, [cards]);

  useEffect(() => {
    if (!running) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      return;
    }

    timerRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        // Fin de ronda
        if (roundIdx < 2) {
          const nextRound = (roundIdx + 1) as 0 | 1 | 2;
          playRoundChime();
          setRoundIdx(nextRound);
          return ROUNDS_SECONDS[nextRound];
        } else {
          playCompleteChime();
          setRunning(false);
          void markBlock('timer321Done', true);
          return 0;
        }
      });
    }, 1000);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, roundIdx]);

  const handleModeChange = async (mode: DailyMode) => {
    const nowIso = new Date().toISOString();
    await db.settings.update('singleton', { dailyMode: mode, updatedAt: nowIso });
    await db.dailyLogs.update(getTodayKey(), { mode, updatedAt: nowIso });
    onDataChanged();
  };

  const markBlock = async (field: 'enCompleted' | 'itCompleted' | 'frCompleted' | 'timer321Done', value: boolean) => {
    const nowIso = new Date().toISOString();
    await db.dailyLogs.update(todayLog.date, {
      blocks: {
        ...todayLog.blocks,
        [field]: value
      },
      updatedAt: nowIso
    });
    onDataChanged();
  };

  const resetTimer = (targetRound: 0 | 1 | 2 = 0) => {
    setRunning(false);
    setRoundIdx(targetRound);
    setSecondsLeft(ROUNDS_SECONDS[targetRound]);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const isStandard = settings.dailyMode === 'standard_80';
  const enMinutes = isStandard ? 30 : 15;
  const itMinutes = isStandard ? 50 : 25;

  return (
    <div className="space-y-5">
      {/* Cabecera de racha y selector 80/40 min */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Plan diario</p>
            <h1 className="text-xl font-extrabold text-white">Hoy en PoliOS</h1>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-amber-500/15 border border-amber-500/30 px-3.5 py-2">
            <Flame className="w-5 h-5 text-amber-400" />
            <div className="leading-tight">
              <p className="text-base font-extrabold text-amber-300">{streak} {streak === 1 ? 'día' : 'días'}</p>
              <p className="text-[11px] text-amber-200/80">Racha activa</p>
            </div>
          </div>
        </div>

        {/* Selector Estándar 80 min / Mínimo Viable 40 min */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950 border border-slate-800">
          <button
            type="button"
            onClick={() => void handleModeChange('standard_80')}
            className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition ${
              isStandard ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Estándar (80 min)
          </button>
          <button
            type="button"
            onClick={() => void handleModeChange('minimum_40')}
            className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition ${
              !isStandard ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Mínimo Viable (40 min)
          </button>
        </div>

        {!settings.diagnosticsCompleted.en && (
          <button
            type="button"
            onClick={onOpenDiagnostics}
            className="w-full flex items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-3.5 py-3 text-left hover:bg-emerald-950/60 transition"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <p className="text-sm font-bold text-emerald-200">Hacer diagnóstico inicial de Inglés</p>
                <p className="text-xs text-emerald-300/80">4 pruebas + 6 frases activas autocorregibles</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-emerald-300 shrink-0" />
          </button>
        )}
      </section>

      {/* 2 Bloques diarios separados (para evitar mezcla mental entre idiomas) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Bloques separados de hoy
          </h2>
          <span className="text-xs text-slate-400">{todayLog.blocks.reviewsCount} repasos hechos</span>
        </div>

        {/* Bloque 1: Inglés */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                Bloque 1 · Inglés ({enMinutes} min)
              </span>
              <h3 className="text-base font-bold text-white mt-1.5">Reactivación Rápida (B1 → B1+)</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {dueCounts.en} tarjetas pendientes hoy · Connected speech, tiempos pasados y phrasal verbs
              </p>
            </div>
            <button
              type="button"
              onClick={() => void markBlock('enCompleted', !todayLog.blocks.enCompleted)}
              className="p-2 rounded-xl hover:bg-slate-800 text-emerald-400 shrink-0"
              aria-label="Marcar bloque de inglés completado"
            >
              {todayLog.blocks.enCompleted ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6 text-slate-600" />}
            </button>
          </div>
          <button
            type="button"
            onClick={() => onStartStudy('en')}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] py-3 text-sm font-bold text-white"
          >
            <BookOpen className="w-4 h-4" />
            Empezar Inglés ({dueCounts.en} pendientes)
          </button>
        </div>

        {/* Bloque 2: Italiano */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                Bloque 2 · Italiano ({itMinutes} min)
              </span>
              <h3 className="text-base font-bold text-white mt-1.5">Carril Principal A0 → B1</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {dueCounts.it} tarjetas pendientes hoy · Con Escudo Anti-Itañol y fonética limpia
              </p>
            </div>
            <button
              type="button"
              onClick={() => void markBlock('itCompleted', !todayLog.blocks.itCompleted)}
              className="p-2 rounded-xl hover:bg-slate-800 text-amber-400 shrink-0"
              aria-label="Marcar bloque de italiano completado"
            >
              {todayLog.blocks.itCompleted ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6 text-slate-600" />}
            </button>
          </div>
          <button
            type="button"
            onClick={() => onStartStudy('it')}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.99] py-3 text-sm font-bold text-slate-950"
          >
            <BookOpen className="w-4 h-4" />
            Empezar Italiano ({dueCounts.it} pendientes)
          </button>
        </div>

        {/* Bloque 3: Francés (bloqueado hasta Italiano B1 o desbloqueo manual) */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          {frenchUnlocked ? (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30">
                    Fase 3 · Francés desbloqueado
                  </span>
                  <h3 className="text-base font-bold text-white mt-1.5">Reactivación Francés con Escudo IT/FR</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{dueCounts.fr} tarjetas pendientes hoy</p>
                </div>
                <button
                  type="button"
                  onClick={() => void markBlock('frCompleted', !todayLog.blocks.frCompleted)}
                  className="p-2 rounded-xl hover:bg-slate-800 text-sky-400 shrink-0"
                >
                  {todayLog.blocks.frCompleted ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6 text-slate-600" />}
                </button>
              </div>
              <button
                type="button"
                onClick={() => onStartStudy('fr')}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 py-3 text-sm font-bold text-white"
              >
                <BookOpen className="w-4 h-4" />
                Estudiar Francés ({dueCounts.fr} pendientes)
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-slate-400">
              <div className="p-2.5 rounded-xl bg-slate-800/80 text-slate-400">
                <Lock className="w-5 h-5" />
              </div>
              <div className="text-xs leading-relaxed">
                <p className="font-bold text-slate-200 text-sm">Fase 3: Francés congelado (protección anti-interferencia)</p>
                <p>Se desbloquea automáticamente al completar Italiano B1 (M0–M5) en el Mapa Curricular.</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Cronómetro 3-2-1 con Web Audio API */}
      <section className="rounded-2xl border border-indigo-500/30 bg-gradient-to-b from-slate-900 to-slate-950 p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Timer className="w-5 h-5 text-indigo-400" />
            <div>
              <h2 className="text-base font-bold text-white">Cronómetro de fluidez 3-2-1</h2>
              <p className="text-xs text-slate-400">Cuenta el mismo tema en 3 min → 2 min → 1 min</p>
            </div>
          </div>
          {todayLog.blocks.timer321Done && (
            <span className="text-xs font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-full">
              Hecho hoy
            </span>
          )}
        </div>

        {/* Selector de tema */}
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
              Tema {topicIdx + 1}/{availableTopics.length} ({currentTopic.lang.toUpperCase()})
            </span>
            <button
              type="button"
              onClick={() => setTopicIdx((prev) => (prev + 1) % availableTopics.length)}
              className="text-xs font-semibold text-indigo-300 hover:text-indigo-200 underline"
            >
              Cambiar tema
            </button>
          </div>
          <p className="text-sm font-bold text-white">{currentTopic.title}</p>
          <ul className="text-xs text-slate-400 list-disc pl-4 space-y-0.5">
            {currentTopic.cues.map((cue) => (
              <li key={cue}>{cue}</li>
            ))}
          </ul>
        </div>

        {/* Indicador de rondas y reloj */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { idx: 0 as const, label: 'Ronda 3 min' },
            { idx: 1 as const, label: 'Ronda 2 min' },
            { idx: 2 as const, label: 'Ronda 1 min' }
          ].map((r) => (
            <button
              key={r.idx}
              type="button"
              onClick={() => resetTimer(r.idx)}
              className={`py-2 rounded-xl text-xs font-bold border transition ${
                roundIdx === r.idx
                  ? 'bg-indigo-600/30 border-indigo-400 text-indigo-100'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="text-4xl font-mono font-extrabold tracking-tight text-white tabular-nums">
            {mm}:{ss}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) resetTimer(0);
                setRunning((r) => !r);
              }}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-bold text-white"
            >
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? 'Pausar' : 'Iniciar'}
            </button>
            <button
              type="button"
              onClick={() => resetTimer(0)}
              aria-label="Reiniciar cronómetro"
              className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
