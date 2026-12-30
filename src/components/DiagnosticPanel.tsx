import { useState } from 'react';
import { CheckCircle2, XCircle, Volume2, RotateCcw } from 'lucide-react';
import { EN_ACTIVE_DRILLS, EN_DIAGNOSTIC_QUESTIONS } from '../data/seedEnglish';
import { FR_DIAGNOSTIC_QUESTIONS } from '../data/seedFrench';
import { speakText } from '../adapters/ttsAdapter';
import { db } from '../adapters/storageAdapter';
import type { AppSettings } from '../types/models';

interface DiagnosticPanelProps {
  lang: 'en' | 'fr';
  settings: AppSettings;
  onUpdated: () => void;
}

function normalizeAnswer(input: string): string {
  return input
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[.,?!;:"()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function DiagnosticPanel({ lang, settings, onUpdated }: DiagnosticPanelProps) {
  const questions = lang === 'en' ? EN_DIAGNOSTIC_QUESTIONS : FR_DIAGNOSTIC_QUESTIONS;
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  // Frases activas autocorregibles (Inglés)
  const [drillInputs, setDrillInputs] = useState<Record<string, string>>({});
  const [drillChecked, setDrillChecked] = useState<Record<string, boolean>>({});

  const correctCount = questions.reduce((acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc), 0);

  const handleFinishQuiz = async () => {
    setSubmitted(true);
    const nowIso = new Date().toISOString();
    await db.settings.update('singleton', {
      diagnosticsCompleted: {
        ...settings.diagnosticsCompleted,
        [lang]: true
      },
      diagnosticScores: {
        ...settings.diagnosticScores,
        [lang]: correctCount
      },
      updatedAt: nowIso
    });
    onUpdated();
  };

  const resetQuiz = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">
              {lang === 'en'
                ? 'Test Diagnóstico Inglés (4 pruebas — Sprint B1 -> B1+)'
                : 'Diagnóstico Rápido de Reactivación (Francés)'}
            </h3>
            <p className="text-xs text-slate-400">
              {settings.diagnosticsCompleted[lang]
                ? `Última puntuación guardada: ${settings.diagnosticScores[lang] ?? 0}/${questions.length}`
                : 'Completa estas 4 preguntas para calibrar tus puntos ciegos.'}
            </p>
          </div>
          {submitted && (
            <button
              type="button"
              onClick={resetQuiz}
              className="flex items-center gap-1.5 text-xs font-semibold text-indigo-300 hover:text-indigo-200 px-3 py-1.5 rounded-lg bg-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Repetir
            </button>
          )}
        </div>

        <div className="space-y-4">
          {questions.map((q, idx) => {
            const picked = answers[q.id];
            const isCorrect = picked === q.correctIndex;
            return (
              <div key={q.id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-indigo-300 font-semibold">
                  <span>
                    Prueba {idx + 1}: {q.skill}
                  </span>
                </div>
                <p className="text-sm text-slate-100 font-medium">{q.prompt}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = picked === optIdx;
                    let style = 'border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500';
                    if (submitted) {
                      if (optIdx === q.correctIndex) {
                        style = 'border-emerald-500 bg-emerald-950/60 text-emerald-200';
                      } else if (selected && !isCorrect) {
                        style = 'border-rose-500 bg-rose-950/60 text-rose-200';
                      }
                    } else if (selected) {
                      style = 'border-indigo-400 bg-indigo-600/30 text-white';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`text-left text-sm px-3 py-2.5 rounded-xl border transition ${style}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p className={`text-xs pt-1 ${isCorrect ? 'text-emerald-300' : 'text-amber-300'}`}>
                    {isCorrect ? 'Correcto. ' : 'Revisa esto: '}
                    {q.explanationEs}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {!submitted ? (
          <button
            type="button"
            disabled={Object.keys(answers).length < questions.length}
            onClick={handleFinishQuiz}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-bold text-white disabled:opacity-40"
          >
            Corregir diagnóstico ({Object.keys(answers).length}/{questions.length} respondidas)
          </button>
        ) : (
          <div className="rounded-xl bg-indigo-950/60 border border-indigo-700/60 p-3.5 text-sm text-indigo-100">
            Resultado: <span className="font-bold">{correctCount}/{questions.length}</span>.{' '}
            {correctCount >= 3
              ? 'Buena base pasiva: prioriza velocidad oral (3-2-1) y connected speech.'
              : 'Conviene reforzar primero las tarjetas Cloze de M1-M3 antes de acelerar.'}
          </div>
        )}
      </div>

      {lang === 'en' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-4">
          <div>
            <h3 className="text-base font-bold text-white">6 Frases Activas Autocorregibles (Inglés)</h3>
            <p className="text-xs text-slate-400">
              Traduce al inglés natural sin mirar apuntes. Pulsa «Comprobar» para validar y escuchar el modelo.
            </p>
          </div>

          <div className="space-y-3">
            {EN_ACTIVE_DRILLS.map((drill, i) => {
              const userVal = drillInputs[drill.id] ?? '';
              const checked = drillChecked[drill.id];
              const isMatch = checked && drill.expectedAnswers.includes(normalizeAnswer(userVal));
              return (
                <div key={drill.id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-2">
                  <p className="text-sm font-medium text-slate-100">
                    {i + 1}. {drill.promptEs}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={userVal}
                      onChange={(e) => {
                        setDrillInputs((prev) => ({ ...prev, [drill.id]: e.target.value }));
                        setDrillChecked((prev) => ({ ...prev, [drill.id]: false }));
                      }}
                      placeholder="Escribe tu frase en inglés..."
                      className="flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => setDrillChecked((prev) => ({ ...prev, [drill.id]: true }))}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white"
                    >
                      Comprobar
                    </button>
                  </div>
                  {checked && (
                    <div className="flex items-start justify-between gap-2 pt-1">
                      <div className="text-xs space-y-1">
                        <div className={`flex items-center gap-1.5 font-semibold ${isMatch ? 'text-emerald-400' : 'text-amber-300'}`}>
                          {isMatch ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                          <span>{isMatch ? '¡Natural y precisa!' : `Modelo natural: ${drill.modelAnswer}`}</span>
                        </div>
                        <p className="text-slate-400">{drill.hint}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void speakText(drill.modelAnswer, settings.englishAccent, 1.0)}
                        className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 shrink-0"
                        title="Escuchar modelo"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
