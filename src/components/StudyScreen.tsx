import { useEffect, useMemo, useState } from 'react';
import { Volume2, Turtle, AlertTriangle, CheckCircle2, Sparkles, Keyboard, Lock } from 'lucide-react';
import type { AppSettings, Card, DailyLog, FrictionNote, LanguageCode, TtsLangCode } from '../types/models';
import {
  isCardDue,
  previewCardReviews,
  reviewCard,
  type ReviewRatingKey
} from '../services/fsrsService';
import { convertFrictionToCard, db } from '../adapters/storageAdapter';
import { speakText } from '../adapters/ttsAdapter';

interface StudyScreenProps {
  initialLang: LanguageCode;
  settings: AppSettings;
  todayLog: DailyLog;
  cards: Card[];
  frictionNotes: FrictionNote[];
  frenchUnlocked: boolean;
  onDataChanged: () => void;
}

function renderClozeFront(prompt: string): string {
  return prompt.replace(/\{\{(.*?)\}\}/g, ' [ _____ ] ');
}

function renderClozeBackParts(prompt: string): { text: string; highlight: boolean }[] {
  const regex = /\{\{(.*?)\}\}/g;
  const parts: { text: string; highlight: boolean }[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(prompt)) !== null) {
    if (match.index > lastIdx) {
      parts.push({ text: prompt.slice(lastIdx, match.index), highlight: false });
    }
    parts.push({ text: match[1], highlight: true });
    lastIdx = match.index + match[0].length;
  }
  if (lastIdx < prompt.length) {
    parts.push({ text: prompt.slice(lastIdx), highlight: false });
  }
  return parts;
}

export function StudyScreen({
  initialLang,
  settings,
  todayLog,
  cards,
  frictionNotes,
  frenchUnlocked,
  onDataChanged
}: StudyScreenProps) {
  const [selectedLang, setSelectedLang] = useState<LanguageCode>(
    initialLang === 'fr' && !frenchUnlocked ? 'it' : initialLang
  );
  const [revealed, setRevealed] = useState(false);
  const [practiceAll, setPracticeAll] = useState(false);
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [audioError, setAudioError] = useState<string | null>(null);

  useEffect(() => {
    if (initialLang === 'fr' && !frenchUnlocked) return;
    setSelectedLang(initialLang);
    setRevealed(false);
    setPracticeAll(false);
    setPracticeIndex(0);
  }, [initialLang, frenchUnlocked]);

  const langCards = useMemo(() => cards.filter((c) => c.lang === selectedLang), [cards, selectedLang]);

  const dueQueue = useMemo(() => {
    const now = new Date();
    return langCards
      .filter((c) => isCardDue(c, now))
      .sort((a, b) => new Date(a.fsrs.due).getTime() - new Date(b.fsrs.due).getTime());
  }, [langCards]);

  const activeCard: Card | undefined = practiceAll
    ? langCards[practiceIndex % Math.max(1, langCards.length)]
    : dueQueue[0];

  const previews = useMemo(
    () => (activeCard ? previewCardReviews(activeCard, new Date()) : null),
    [activeCard]
  );

  const pendingFrictions = useMemo(
    () => frictionNotes.filter((n) => !n.convertedToCardId && (n.lang !== 'fr' || frenchUnlocked)),
    [frictionNotes, frenchUnlocked]
  );

  const getVoiceLang = (card: Card): TtsLangCode => {
    if (card.lang === 'en') return settings.englishAccent;
    if (card.lang === 'it') return 'it-IT';
    return 'fr-FR';
  };

  const handleSpeak = async (rate: number) => {
    if (!activeCard) return;
    setAudioError(null);
    try {
      await speakText(activeCard.fullSentence, getVoiceLang(activeCard), rate);
    } catch (err) {
      setAudioError(err instanceof Error ? err.message : 'No se pudo reproducir el audio.');
    }
  };

  const handleRate = async (ratingKey: ReviewRatingKey) => {
    if (!activeCard) return;
    const now = new Date();
    const updated = reviewCard(activeCard, ratingKey, now);
    await db.cards.put(updated);

    await db.dailyLogs.update(todayLog.date, {
      blocks: {
        ...todayLog.blocks,
        reviewsCount: todayLog.blocks.reviewsCount + 1
      },
      updatedAt: now.toISOString()
    });

    setRevealed(false);
    if (practiceAll) {
      setPracticeIndex((i) => i + 1);
    }
    onDataChanged();
  };

  const handleEnglishAccentChange = async (accent: 'en-US' | 'en-GB') => {
    await db.settings.update('singleton', {
      englishAccent: accent,
      updatedAt: new Date().toISOString()
    });
    onDataChanged();
  };

  // Atajos de teclado en PC: Espacio (girar), 1-4 (calificar), A (audio)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (!activeCard) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setRevealed((r) => !r);
      } else if (e.key.toLowerCase() === 'a') {
        e.preventDefault();
        void handleSpeak(1.0);
      } else if (revealed) {
        if (e.key === '1') void handleRate('again');
        else if (e.key === '2') void handleRate('hard');
        else if (e.key === '3') void handleRate('good');
        else if (e.key === '4') void handleRate('easy');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCard, revealed, settings.englishAccent, todayLog]);

  return (
    <div className="space-y-4">
      {/* Selector de idioma */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="grid grid-cols-3 gap-1.5 flex-1 min-w-[240px] p-1 rounded-xl bg-slate-900 border border-slate-800">
          {(
            [
              { code: 'en', label: 'Inglés' },
              { code: 'it', label: 'Italiano' },
              { code: 'fr', label: 'Francés' }
            ] as const
          ).map((item) => {
            const locked = item.code === 'fr' && !frenchUnlocked;
            const active = selectedLang === item.code;
            return (
              <button
                key={item.code}
                type="button"
                disabled={locked}
                onClick={() => {
                  setSelectedLang(item.code);
                  setRevealed(false);
                  setPracticeAll(false);
                }}
                className={`py-2 px-2 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1 transition ${
                  active ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                } disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                {locked && <Lock className="w-3.5 h-3.5" />}
                {item.label}
              </button>
            );
          })}
        </div>

        {selectedLang === 'en' && (
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold">
            {(['en-US', 'en-GB'] as const).map((acc) => (
              <button
                key={acc}
                type="button"
                onClick={() => void handleEnglishAccentChange(acc)}
                className={`px-2.5 py-1.5 rounded-lg ${
                  settings.englishAccent === acc ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {acc}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Estado de cola */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          {practiceAll
            ? `Repaso libre (${(practiceIndex % Math.max(1, langCards.length)) + 1}/${langCards.length})`
            : `${dueQueue.length} tarjetas pendientes hoy · Total mazo: ${langCards.length}`}
        </span>
        <span className="hidden sm:inline-flex items-center gap-1 text-slate-500">
          <Keyboard className="w-3.5 h-3.5" /> Espacio: girar · 1-4: calificar · A: audio
        </span>
      </div>

      {/* Tarjeta FSRS */}
      {activeCard ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-5 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-800 text-indigo-300">
              {activeCard.moduleId} · {activeCard.type === 'cloze' ? 'Cloze' : activeCard.type === 'friction' ? 'Fricción' : 'Frase'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleSpeak(1.0)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white"
              >
                <Volume2 className="w-4 h-4 text-indigo-400" /> 1.0x
              </button>
              <button
                type="button"
                onClick={() => void handleSpeak(0.72)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
              >
                <Turtle className="w-4 h-4 text-amber-400" /> 0.72x
              </button>
            </div>
          </div>

          {audioError && <p className="text-xs text-rose-400">{audioError}</p>}

          {/* Anverso / Reverso */}
          <div
            onClick={() => setRevealed((r) => !r)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setRevealed((r) => !r);
            }}
            className="min-h-[150px] flex flex-col justify-center rounded-xl bg-slate-950/80 border border-slate-800 p-5 cursor-pointer select-none"
          >
            {!revealed ? (
              <div className="space-y-3 text-center">
                <p className="text-lg sm:text-xl font-bold text-white leading-relaxed">
                  {activeCard.type === 'cloze' ? renderClozeFront(activeCard.prompt) : activeCard.prompt}
                </p>
                <p className="text-sm text-slate-400">{activeCard.translationEs}</p>
                <p className="text-xs text-indigo-400 pt-2 font-semibold">Toca la tarjeta (o pulsa Espacio) para ver la respuesta</p>
              </div>
            ) : (
              <div className="space-y-3 text-center">
                <p className="text-lg sm:text-xl font-bold text-white leading-relaxed">
                  {activeCard.type === 'cloze'
                    ? renderClozeBackParts(activeCard.prompt).map((part, idx) =>
                        part.highlight ? (
                          <span
                            key={idx}
                            className="px-1.5 py-0.5 mx-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                          >
                            {part.text}
                          </span>
                        ) : (
                          <span key={idx}>{part.text}</span>
                        )
                      )
                    : activeCard.fullSentence}
                </p>
                <p className="text-sm text-slate-300">{activeCard.translationEs}</p>
                {activeCard.trapWarning && (
                  <div className="mt-3 flex items-start gap-2 text-left rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-200">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{activeCard.trapWarning}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Botones de acción amplios para pulgar */}
          {!revealed ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] text-base font-extrabold text-white"
            >
              Mostrar respuesta
            </button>
          ) : (
            previews && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { key: 'again', style: 'bg-rose-600/20 border-rose-500/50 text-rose-200 hover:bg-rose-600/30', shortcut: '1' },
                    { key: 'hard', style: 'bg-amber-600/20 border-amber-500/50 text-amber-200 hover:bg-amber-600/30', shortcut: '2' },
                    { key: 'good', style: 'bg-emerald-600/20 border-emerald-500/50 text-emerald-200 hover:bg-emerald-600/30', shortcut: '3' },
                    { key: 'easy', style: 'bg-sky-600/20 border-sky-500/50 text-sky-200 hover:bg-sky-600/30', shortcut: '4' }
                  ] as const
                ).map((btn) => {
                  const preview = previews[btn.key];
                  return (
                    <button
                      key={btn.key}
                      type="button"
                      onClick={() => void handleRate(btn.key)}
                      className={`py-3.5 px-2 rounded-xl border font-bold transition active:scale-[0.98] flex flex-col items-center justify-center ${btn.style}`}
                    >
                      <span className="text-sm">
                        {preview.labelEs} <span className="opacity-60 text-[11px] hidden sm:inline">[{btn.shortcut}]</span>
                      </span>
                      <span className="text-xs opacity-90 font-normal mt-0.5">{preview.intervalLabel}</span>
                    </button>
                  );
                })}
              </div>
            )
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-6 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
          <h3 className="text-lg font-bold text-white">¡Cola de hoy completada!</h3>
          <p className="text-sm text-slate-300">
            Has repasado todas las tarjetas programadas por FSRS para este idioma hoy.
          </p>
          <button
            type="button"
            onClick={() => {
              setPracticeAll(true);
              setPracticeIndex(0);
              setRevealed(false);
            }}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white"
          >
            Practicar mazo extra de todos modos
          </button>
        </div>
      )}

      {/* Bandeja de notas de fricción pendientes de convertir */}
      {pendingFrictions.length > 0 && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">
              Notas de fricción pendientes ({pendingFrictions.length})
            </h3>
          </div>
          <div className="space-y-2">
            {pendingFrictions.map((note) => (
              <div
                key={note.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-slate-950 border border-slate-800 p-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    [{note.lang.toUpperCase()}] {note.text}
                  </p>
                  {note.translationEs && <p className="text-xs text-slate-400 truncate">{note.translationEs}</p>}
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await convertFrictionToCard(note);
                    onDataChanged();
                  }}
                  className="shrink-0 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white"
                >
                  Crear tarjeta
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
