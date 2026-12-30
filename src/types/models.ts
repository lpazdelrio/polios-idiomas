export type LanguageCode = 'en' | 'it' | 'fr';

export type TtsLangCode = 'en-US' | 'en-GB' | 'it-IT' | 'fr-FR';

export type CardType = 'cloze' | 'phrase' | 'friction';

export type DailyMode = 'standard_80' | 'minimum_40';

export type ObjectiveStatus = 'pending' | 'mastered';

/**
 * Estado completo compatible con ts-fsrs (serializado con fechas ISO para IndexedDB y JSON).
 */
export interface FsrsStateRecord {
  due: string;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  reps: number;
  lapses: number;
  state: number; // 0=New, 1=Learning, 2=Review, 3=Relearning
  last_review?: string;
}

export interface Card {
  id: string;
  lang: LanguageCode;
  moduleId: string;
  type: CardType;
  prompt: string; // Puede contener {{hueco}} en tipo cloze
  answer: string;
  fullSentence: string;
  translationEs: string;
  trapWarning?: string; // Escudo Anti-Itañol o Anti-Interferencia
  ttsLang: TtsLangCode;
  fsrs: FsrsStateRecord;
  createdAt: string;
  updatedAt: string;
}

export interface DailyBlockState {
  enCompleted: boolean;
  itCompleted: boolean;
  frCompleted: boolean;
  timer321Done: boolean;
  reviewsCount: number;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD (clave primaria)
  mode: DailyMode;
  blocks: DailyBlockState;
  notes?: string;
  updatedAt: string;
}

export interface Objective {
  id: string;
  lang: LanguageCode;
  moduleId: string; // ej: en-m0 .. en-m5, it-m0 .. it-m5, fr-m0 .. fr-m3
  moduleOrder: number; // 0..5
  phase: 1 | 2 | 3;
  title: string;
  communicativeGoal: string;
  exitChallenge: string;
  rubricChecklist: string[];
  checkedRubric: boolean[];
  status: ObjectiveStatus;
  masteredAt?: string;
  updatedAt: string;
}

export interface FrictionNote {
  id: string;
  lang: LanguageCode;
  text: string;
  translationEs?: string;
  context?: string;
  convertedToCardId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShadowingTake {
  id: string;
  cardId: string;
  lang: LanguageCode;
  sentence: string;
  mimeType: string;
  audioBlob: Blob;
  durationMs: number;
  createdAt: string;
  expiresAt: string; // createdAt + 7 días
}

export interface AppSettings {
  id: 'singleton';
  dailyMode: DailyMode;
  englishAccent: 'en-US' | 'en-GB';
  frenchManualUnlock: boolean;
  frenchUnlockedByMastery: boolean;
  diagnosticsCompleted: {
    en: boolean;
    fr: boolean;
  };
  diagnosticScores: {
    en?: number;
    fr?: number;
  };
  updatedAt: string;
}

export interface DiagnosticQuestion {
  id: string;
  lang: 'en' | 'fr';
  skill: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanationEs: string;
}

export interface ActiveSentenceDrill {
  id: string;
  lang: 'en';
  promptEs: string;
  expectedAnswers: string[];
  modelAnswer: string;
  hint: string;
}

export interface PhoneticRule {
  id: string;
  lang: 'it';
  pattern: string;
  title: string;
  ruleEs: string;
  examples: { word: string; tip: string }[];
  contrastPair?: { a: string; meaningA: string; b: string; meaningB: string };
}

export interface FalseFriendItem {
  id: string;
  pair: 'ES-IT' | 'IT-FR' | 'ES-FR';
  wordA: string;
  meaningA: string;
  trapWord: string;
  actualMeaning: string;
  naturalAlternative: string;
  exampleSentence: string;
  ttsLang: TtsLangCode;
}

export interface Topic321 {
  id: string;
  lang: LanguageCode;
  title: string;
  cues: string[];
}

/**
 * Payload de copia de seguridad JSON y sincronización Gist.
 * IMPORTANTE: nunca incluye tokens ni credenciales, ni Blobs binarios de audio.
 */
export interface BackupPayload {
  schemaVersion: 1;
  appName: 'PoliOS';
  exportedAt: string;
  updatedAt: string;
  settings: AppSettings;
  cards: Card[];
  dailyLogs: DailyLog[];
  objectives: Objective[];
  frictionNotes: FrictionNote[];
}

export interface SyncConfigLocal {
  gistToken: string;
  gistId: string;
  lastSyncedAt?: string;
}
