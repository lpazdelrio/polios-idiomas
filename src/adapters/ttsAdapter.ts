import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import type { TtsLangCode } from '../types/models';

export interface TtsDiagnosticResult {
  platform: 'capacitor-native' | 'web';
  available: boolean;
  languages: {
    code: TtsLangCode;
    label: string;
    detected: boolean;
    voiceName?: string;
  }[];
  androidTip?: string;
}

const TARGET_LANGS: { code: TtsLangCode; label: string }[] = [
  { code: 'en-US', label: 'Inglés (EE. UU.)' },
  { code: 'en-GB', label: 'Inglés (Reino Unido)' },
  { code: 'it-IT', label: 'Italiano' },
  { code: 'fr-FR', label: 'Francés' }
];

function isNativePlatform(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export async function speakText(text: string, lang: TtsLangCode, rate = 1.0): Promise<void> {
  const cleanText = text.replace(/\{\{|\}\}/g, '').trim();
  if (!cleanText) return;

  if (isNativePlatform()) {
    try {
      await TextToSpeech.stop();
    } catch {
      // Ignorar si no había locución activa
    }
    await TextToSpeech.speak({
      text: cleanText,
      lang,
      rate,
      pitch: 1.0,
      volume: 1.0,
      category: 'ambient'
    });
    return;
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    throw new Error('Tu navegador no soporta síntesis de voz local.');
  }

  window.speechSynthesis.cancel();
  await new Promise<void>((resolve, reject) => {
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const exact = voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase());
    const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
    if (exact) utterance.voice = exact;
    else if (prefix) utterance.voice = prefix;

    utterance.onend = () => resolve();
    utterance.onerror = (ev) => {
      if (ev.error === 'interrupted' || ev.error === 'canceled') {
        resolve();
      } else {
        reject(new Error(`Error de voz (${ev.error})`));
      }
    };
    window.speechSynthesis.speak(utterance);
  });
}

export async function stopSpeaking(): Promise<void> {
  if (isNativePlatform()) {
    try {
      await TextToSpeech.stop();
    } catch {
      // noop
    }
    return;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function diagnoseOfflineVoices(): Promise<TtsDiagnosticResult> {
  if (isNativePlatform()) {
    try {
      const { languages } = await TextToSpeech.getSupportedLanguages();
      const normalized = languages.map((l) => l.replace('_', '-').toLowerCase());
      const results = TARGET_LANGS.map((target) => {
        const lower = target.code.toLowerCase();
        const prefix = lower.slice(0, 2);
        const found = normalized.includes(lower) || normalized.some((l) => l.startsWith(`${prefix}-`) || l === prefix);
        return {
          code: target.code,
          label: target.label,
          detected: found
        };
      });
      const missing = results.filter((r) => !r.detected);
      return {
        platform: 'capacitor-native',
        available: true,
        languages: results,
        androidTip:
          missing.length > 0
            ? 'Faltan paquetes de voz offline en Android. Abre Ajustes > Sistema > Idiomas > Salida de texto a voz > Motor de Google > Instalar datos de voz y descarga Inglés, Italiano y Francés.'
            : 'Todas las voces necesarias están listas en Android.'
      };
    } catch {
      return {
        platform: 'capacitor-native',
        available: false,
        languages: TARGET_LANGS.map((t) => ({ ...t, detected: false })),
        androidTip:
          'No se pudo consultar el motor de voz de Android. Comprueba que "Servicios de voz de Google" esté activado en Ajustes de Android.'
      };
    }
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return {
      platform: 'web',
      available: false,
      languages: TARGET_LANGS.map((t) => ({ ...t, detected: false }))
    };
  }

  // En algunos navegadores las voces tardan un tick en cargarse
  let voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) {
    await new Promise((r) => setTimeout(r, 250));
    voices = window.speechSynthesis.getVoices();
  }

  const results = TARGET_LANGS.map((target) => {
    const lower = target.code.toLowerCase();
    const prefix = lower.slice(0, 2);
    const match =
      voices.find((v) => v.lang.toLowerCase() === lower) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    return {
      code: target.code,
      label: target.label,
      detected: Boolean(match),
      voiceName: match?.name
    };
  });

  return {
    platform: 'web',
    available: voices.length > 0,
    languages: results,
    androidTip:
      results.some((r) => !r.detected)
        ? 'Si falta alguna voz en tu PC, puedes instalar paquetes de idioma en Windows (Configuración > Hora e idioma > Voz) o usar Edge/Chrome.'
        : 'Todas las voces locales del navegador están disponibles.'
  };
}
