import { useState } from 'react';
import { X, Sparkles, Plus } from 'lucide-react';
import type { FrictionNote, LanguageCode } from '../types/models';
import { convertFrictionToCard, db } from '../adapters/storageAdapter';

interface FrictionModalProps {
  isOpen: boolean;
  frenchUnlocked: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function FrictionModal({ isOpen, frenchUnlocked, onClose, onSaved }: FrictionModalProps) {
  const [lang, setLang] = useState<LanguageCode>('it');
  const [text, setText] = useState('');
  const [translationEs, setTranslationEs] = useState('');
  const [context, setContext] = useState('');
  const [convertImmediately, setConvertImmediately] = useState(true);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    setSaving(true);
    try {
      const now = new Date();
      const nowIso = now.toISOString();
      const note: FrictionNote = {
        id: `fn-${now.getTime()}`,
        lang,
        text: trimmed,
        translationEs: translationEs.trim() || undefined,
        context: context.trim() || undefined,
        createdAt: nowIso,
        updatedAt: nowIso
      };
      await db.frictionNotes.put(note);

      if (convertImmediately) {
        await convertFrictionToCard(note, db, now);
      }

      setText('');
      setTranslationEs('');
      setContext('');
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Captura rápida (+ Fricción)</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-400 mb-4">
          Anota una expresión que te costó decir o entender hoy. Puedes convertirla en tarjeta SRS en el acto.
        </p>

        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { code: 'en', label: 'Inglés' },
                { code: 'it', label: 'Italiano' },
                { code: 'fr', label: 'Francés', disabled: !frenchUnlocked }
              ] as const
            ).map((opt) => (
              <button
                key={opt.code}
                type="button"
                disabled={'disabled' in opt && opt.disabled}
                onClick={() => setLang(opt.code)}
                className={`py-2.5 rounded-xl text-sm font-semibold border transition ${
                  lang === opt.code
                    ? 'bg-indigo-600 border-indigo-400 text-white'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                } disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Frase o expresión en el idioma objetivo *
            </label>
            <input
              type="text"
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={lang === 'it' ? 'Ej: Non vedo l’ora di partire' : 'Ej: I ran out of time'}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Traducción en español</label>
            <input
              type="text"
              value={translationEs}
              onChange={(e) => setTranslationEs(e.target.value)}
              placeholder="Ej: No veo la hora de salir de viaje"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Nota anti-trampa o contexto (opcional)
            </label>
            <input
              type="text"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Ej: Evitar traducir literal desde español"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={convertImmediately}
              onChange={(e) => setConvertImmediately(e.target.checked)}
              className="w-4 h-4 rounded accent-indigo-500"
            />
            <span className="text-sm text-slate-200">Convertir directamente en tarjeta SRS (1 toque)</span>
          </label>

          <button
            type="submit"
            disabled={saving || !text.trim()}
            className="w-full mt-2 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] py-3 text-sm font-bold text-white disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            {saving ? 'Guardando...' : convertImmediately ? 'Guardar y crear tarjeta SRS' : 'Guardar nota de fricción'}
          </button>
        </form>
      </div>
    </div>
  );
}
