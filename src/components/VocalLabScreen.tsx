import { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, Square, Volume2, Play, Trash2, ChevronLeft, ChevronRight, Turtle, Lock } from 'lucide-react';
import type { AppSettings, Card, LanguageCode, ShadowingTake, TtsLangCode } from '../types/models';
import { db, saveShadowingTake } from '../adapters/storageAdapter';
import { speakText } from '../adapters/ttsAdapter';

interface VocalLabScreenProps {
  settings: AppSettings;
  cards: Card[];
  takes: ShadowingTake[];
  frenchUnlocked: boolean;
  onDataChanged: () => void;
}

export function VocalLabScreen({
  settings,
  cards,
  takes,
  frenchUnlocked,
  onDataChanged
}: VocalLabScreenProps) {
  const [lang, setLang] = useState<LanguageCode>('it');
  const [cardIdx, setCardIdx] = useState(0);
  const [recording, setRecording] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeAudioUrl, setActiveAudioUrl] = useState<string | null>(null);
  const [activeTakeId, setActiveTakeId] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const startTimeRef = useRef<number>(0);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  const langCards = useMemo(() => cards.filter((c) => c.lang === lang), [cards, lang]);
  const currentCard = langCards[cardIdx % Math.max(1, langCards.length)];

  const cardTakes = useMemo(
    () =>
      takes
        .filter((t) => (currentCard ? t.cardId === currentCard.id : false))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [takes, currentCard]
  );

  useEffect(() => {
    return () => {
      if (activeAudioUrl) URL.revokeObjectURL(activeAudioUrl);
    };
  }, [activeAudioUrl]);

  const getVoiceLang = (c: Card): TtsLangCode => {
    if (c.lang === 'en') return settings.englishAccent;
    if (c.lang === 'it') return 'it-IT';
    return 'fr-FR';
  };

  const handleListenModel = async (rate: number) => {
    if (!currentCard) return;
    setErrorMsg(null);
    try {
      await speakText(currentCard.fullSentence, getVoiceLang(currentCard), rate);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo reproducir el modelo.');
    }
  };

  const startRecording = async () => {
    if (!currentCard) return;
    setErrorMsg(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg('Este dispositivo o navegador no permite grabar audio desde la app.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const supportedType = preferredTypes.find((t) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t));
      const recorder = supportedType ? new MediaRecorder(stream, { mimeType: supportedType }) : new MediaRecorder(stream);

      chunksRef.current = [];
      startTimeRef.current = Date.now();

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const durationMs = Date.now() - startTimeRef.current;
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const saved = await saveShadowingTake(
          currentCard.id,
          currentCard.lang,
          currentCard.fullSentence,
          blob,
          durationMs
        );
        playTake(saved);
        onDataChanged();
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setErrorMsg('Permiso de micrófono denegado. Actívalo en los ajustes del navegador o de Android para usar Shadowing.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const playTake = (take: ShadowingTake) => {
    if (activeAudioUrl) URL.revokeObjectURL(activeAudioUrl);
    const url = URL.createObjectURL(take.audioBlob);
    setActiveAudioUrl(url);
    setActiveTakeId(take.id);
    setTimeout(() => {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.currentTime = 0;
        void audioPlayerRef.current.play();
      }
    }, 30);
  };

  const deleteTake = async (id: string) => {
    await db.shadowingTakes.delete(id);
    if (activeTakeId === id) {
      setActiveTakeId(null);
      if (activeAudioUrl) URL.revokeObjectURL(activeAudioUrl);
      setActiveAudioUrl(null);
    }
    onDataChanged();
  };

  const daysUntilPurge = (expiresAt: string): number => {
    const diff = new Date(expiresAt).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (24 * 60 * 60 * 1000)));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold text-white">Laboratorio Vocal (Shadowing)</h1>
          <p className="text-xs text-slate-400">
            Escucha el modelo (A), graba tu voz (B) y compáralos. Las tomas se borran solas a los 7 días.
          </p>
        </div>
      </div>

      {/* Selector de idioma */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
        {(
          [
            { code: 'en', label: 'Inglés' },
            { code: 'it', label: 'Italiano' },
            { code: 'fr', label: 'Francés' }
          ] as const
        ).map((item) => {
          const locked = item.code === 'fr' && !frenchUnlocked;
          return (
            <button
              key={item.code}
              type="button"
              disabled={locked}
              onClick={() => {
                setLang(item.code);
                setCardIdx(0);
              }}
              className={`py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1 ${
                lang === item.code ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              } disabled:opacity-40`}
            >
              {locked && <Lock className="w-3.5 h-3.5" />}
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Frase modelo */}
      {currentCard && (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-indigo-300 uppercase">
              Frase {(cardIdx % langCards.length) + 1} / {langCards.length} · {currentCard.moduleId}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCardIdx((i) => (i - 1 + langCards.length) % langCards.length)}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                aria-label="Frase anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCardIdx((i) => (i + 1) % langCards.length)}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                aria-label="Frase siguiente"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-2">
            <p className="text-lg font-bold text-white leading-relaxed">{currentCard.fullSentence}</p>
            <p className="text-xs text-slate-400">{currentCard.translationEs}</p>
            {currentCard.trapWarning && (
              <p className="text-xs text-amber-300 pt-1">{currentCard.trapWarning}</p>
            )}
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-rose-950/50 border border-rose-500/40 p-3 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}

          {/* Controles A/B + Grabación */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => void handleListenModel(1.0)}
              className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-bold text-white"
            >
              <Volume2 className="w-4 h-4 text-indigo-400" /> Modelo A (1.0x)
            </button>
            <button
              type="button"
              onClick={() => void handleListenModel(0.72)}
              className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-bold text-slate-200"
            >
              <Turtle className="w-4 h-4 text-amber-400" /> Modelo A (0.72x)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => (recording ? stopRecording() : void startRecording())}
              className={`flex items-center justify-center gap-2 py-4 rounded-xl text-sm font-extrabold text-white transition ${
                recording
                  ? 'bg-rose-600 hover:bg-rose-500 animate-pulse'
                  : 'bg-indigo-600 hover:bg-indigo-500'
              }`}
            >
              {recording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              {recording ? 'Detener grabación' : 'Grabar mi voz (B)'}
            </button>

            <button
              type="button"
              disabled={cardTakes.length === 0}
              onClick={() => cardTakes[0] && playTake(cardTakes[0])}
              className="flex items-center justify-center gap-2 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-extrabold text-white disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Play className="w-4 h-4" /> Escuchar mi última toma (B)
            </button>
          </div>

          {activeAudioUrl && (
            <audio ref={audioPlayerRef} controls src={activeAudioUrl} className="w-full h-10" />
          )}
        </section>
      )}

      {/* Historial de tomas de esta frase */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
        <h2 className="text-sm font-bold text-white">
          Tus grabaciones de esta frase ({cardTakes.length})
        </h2>
        {cardTakes.length === 0 ? (
          <p className="text-xs text-slate-400">
            Aún no hay grabaciones para esta frase. Escucha el modelo A y pulsa «Grabar mi voz (B)».
          </p>
        ) : (
          <div className="space-y-2">
            {cardTakes.map((take, idx) => (
              <div
                key={take.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-slate-950 border border-slate-800 p-3"
              >
                <div className="text-xs">
                  <p className="font-bold text-slate-100">
                    Toma #{cardTakes.length - idx} · {(take.durationMs / 1000).toFixed(1)}s
                  </p>
                  <p className="text-slate-400">
                    Auto-purga en {daysUntilPurge(take.expiresAt)} días
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => playTake(take)}
                    className="px-3 py-2 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold"
                  >
                    Reproducir
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteTake(take.id)}
                    aria-label="Eliminar toma"
                    className="p-2 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
