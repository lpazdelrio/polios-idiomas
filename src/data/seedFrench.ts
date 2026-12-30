import type { Card, DiagnosticQuestion } from '../types/models';
import { createInitialFsrsState } from '../services/fsrsService';

export const FR_DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: 'fr-diag-1',
    lang: 'fr',
    skill: 'Auxiliar être vs. avoir (Passé Composé)',
    prompt: 'Completa correctamente: "Hier soir, nous ___ au cinéma."',
    options: ['sommes allés', 'avons allés', 'sommes allé', 'avons été'],
    correctIndex: 0,
    explanationEs:
      'Como en italiano con "andare", "aller" usa el auxiliar "être" y concuerda en número: "nous sommes allés".'
  },
  {
    id: 'fr-diag-2',
    lang: 'fr',
    skill: 'Interferencia IT/FR (Falsos amigos)',
    prompt: 'En francés, "Je suis allé dans un magasin" significa que fuiste a:',
    options: ['una tienda', 'un almacén de revistas', 'una revista', 'un taller'],
    correctIndex: 0,
    explanationEs:
      '¡Ojo con la interferencia IT/FR! "Magasin" = tienda (en italiano "negozio"); revista es "magazine".'
  },
  {
    id: 'fr-diag-3',
    lang: 'fr',
    skill: 'Negación natural',
    prompt: '¿Cuál es la forma correcta de "No entiendo nada"?',
    options: ['Je ne comprends rien.', 'Je ne comprends pas rien.', 'Je comprends non rien.', 'Je n’ai rien compris pas.'],
    correctIndex: 0,
    explanationEs:
      '"Ne ... rien" sustituye a "pas". Nunca se combinan "pas" y "rien" juntos.'
  },
  {
    id: 'fr-diag-4',
    lang: 'fr',
    skill: 'Partitivo cotidiano',
    prompt: 'En una panadería dices: "Je voudrais ___ pain, s’il vous plaît."',
    options: ['du', 'le', 'un', 'de la'],
    correctIndex: 0,
    explanationEs:
      'Para cantidades indeterminadas con sustantivo masculino singular ("le pain") usamos el partitivo "du".'
  }
];

interface SeedFrenchInput {
  id: string;
  moduleId: string;
  prompt: string;
  answer: string;
  fullSentence: string;
  translationEs: string;
  trapWarning?: string;
}

const RAW_FR_CARDS: SeedFrenchInput[] = [
  {
    id: 'fr-m0-001',
    moduleId: 'fr-m0',
    prompt: 'Bonjour, je {{voudrais}} un café allongé, s’il vous plaît.',
    answer: 'voudrais',
    fullSentence: 'Bonjour, je voudrais un café allongé, s’il vous plaît.',
    translationEs: 'Buenos días, quisiera un café largo, por favor.',
    trapWarning: 'Escudo IT/FR: en italiano "vorrei", en francés "je voudrais" (s final muda).'
  },
  {
    id: 'fr-m0-002',
    moduleId: 'fr-m0',
    prompt: 'Excusez-moi, où {{se trouve}} la station de métro la plus proche ?',
    answer: 'se trouve',
    fullSentence: 'Excusez-moi, où se trouve la station de métro la plus proche ?',
    translationEs: 'Disculpe, ¿dónde está la estación de metro más cercana?',
    trapWarning: 'Escudo IT/FR: evita mezclar "dove si trova" con "où se trouve".'
  },
  {
    id: 'fr-m0-003',
    moduleId: 'fr-m0',
    prompt: 'Je {{ne comprends pas}} très bien, pouvez-vous répéter ?',
    answer: 'ne comprends pas',
    fullSentence: 'Je ne comprends pas très bien, pouvez-vous répéter ?',
    translationEs: 'No entiendo muy bien, ¿puede repetir?',
    trapWarning: 'En francés oral se suele omitir el "ne", pero conviene dominarlo completo.'
  },
  {
    id: 'fr-m0-004',
    moduleId: 'fr-m0',
    prompt: 'J’ai acheté du fromage dans un petit {{magasin}} du quartier.',
    answer: 'magasin',
    fullSentence: 'J’ai acheté du fromage dans un petit magasin du quartier.',
    translationEs: 'Compré queso en una pequeña tienda del barrio.',
    trapWarning: 'Escudo IT/FR: "magasin" = tienda (en italiano "magazzino" es almacén).'
  },
  {
    id: 'fr-m0-005',
    moduleId: 'fr-m0',
    prompt: 'Hier, je {{suis sorti}} avec des amis après le travail.',
    answer: 'suis sorti',
    fullSentence: 'Hier, je suis sorti avec des amis après le travail.',
    translationEs: 'Ayer salí con unos amigos después del trabajo.',
    trapWarning: 'Escudo IT/FR: salir es "sortir" en francés (no "uscire" ni "salire").'
  },
  {
    id: 'fr-m0-006',
    moduleId: 'fr-m0',
    prompt: 'Il faut {{monter}} au troisième étage pour trouver le bureau.',
    answer: 'monter',
    fullSentence: 'Il faut monter au troisième étage pour trouver le bureau.',
    translationEs: 'Hay que subir al tercer piso para encontrar la oficina.',
    trapWarning: 'Escudo IT/FR: "salir" en francés significa ENSUCIAR; para subir usa "monter".'
  },
  {
    id: 'fr-m0-007',
    moduleId: 'fr-m0',
    prompt: 'Tu peux {{fermer}} la fenêtre ? Il fait un peu froid.',
    answer: 'fermer',
    fullSentence: 'Tu peux fermer la fenêtre ? Il fait un peu froid.',
    translationEs: '¿Puedes cerrar la ventana? Hace un poco de frío.',
    trapWarning: 'Escudo IT/FR: "fermare" en italiano es DETENER, mientras "fermer" en francés es CERRAR.'
  },
  {
    id: 'fr-m0-008',
    moduleId: 'fr-m0',
    prompt: 'Je {{regarde}} souvent des documentaires pour travailler mon oreille.',
    answer: 'regarde',
    fullSentence: 'Je regarde souvent des documentaires pour travailler mon oreille.',
    translationEs: 'Veo a menudo documentales para entrenar el oído.',
    trapWarning: 'Escudo IT/FR: "regarder" = mirar; "garder" = guardar (a diferencia del italiano "guardare").'
  },
  {
    id: 'fr-m0-009',
    moduleId: 'fr-m0',
    prompt: 'On se retrouve {{devant}} la gare à dix-huit heures ?',
    answer: 'devant',
    fullSentence: 'On se retrouve devant la gare à dix-huit heures ?',
    translationEs: '¿Quedamos delante de la estación a las seis?',
    trapWarning: '"On" sustituye a "nous" en casi todo el francés hablado cotidiano.'
  },
  {
    id: 'fr-m0-010',
    moduleId: 'fr-m0',
    prompt: 'Je dois {{prendre}} le train de huit heures demain matin.',
    answer: 'prendre',
    fullSentence: 'Je dois prendre le train de huit heures demain matin.',
    translationEs: 'Tengo que coger el tren de las ocho mañana por la mañana.',
    trapWarning: 'Paralelismo útil: "prendre le train" = "prendere il treno".'
  },
  {
    id: 'fr-m1-011',
    moduleId: 'fr-m1',
    prompt: 'Ça {{fait}} deux mois que je réactive mon français.',
    answer: 'fait',
    fullSentence: 'Ça fait deux mois que je réactive mon français.',
    translationEs: 'Hace dos meses que estoy reactivando mi francés.',
    trapWarning: '"Ça fait + duración + que" expresa duración continuada desde el pasado.'
  },
  {
    id: 'fr-m1-012',
    moduleId: 'fr-m1',
    prompt: 'Est-ce que je peux payer {{par carte}} sans contact ?',
    answer: 'par carte',
    fullSentence: 'Est-ce que je peux payer par carte sans contact ?',
    translationEs: '¿Puedo pagar con tarjeta sin contacto?',
    trapWarning: 'En francés se dice "payer par carte" y "en espèces" (efectivo).'
  },
  {
    id: 'fr-m1-013',
    moduleId: 'fr-m1',
    prompt: 'J’ai {{oublié}} mes lunettes sur la table du salon.',
    answer: 'oublié',
    fullSentence: 'J’ai oublié mes lunettes sur la table du salon.',
    translationEs: 'He olvidado mis gafas sobre la mesa del salón.',
    trapWarning: 'Escudo IT/FR: olvidar = "oublier" (FR) vs. "dimenticare" (IT).'
  },
  {
    id: 'fr-m1-014',
    moduleId: 'fr-m1',
    prompt: 'Nous {{avons besoin}} de réserver une table pour samedi soir.',
    answer: 'avons besoin',
    fullSentence: 'Nous avons besoin de réserver une table pour samedi soir.',
    translationEs: 'Necesitamos reservar una mesa para el sábado por la noche.',
    trapWarning: '"Avoir besoin de" equivale exactamente al italiano "avere bisogno di".'
  },
  {
    id: 'fr-m1-015',
    moduleId: 'fr-m1',
    prompt: 'Je suis {{en retard}}, le bus n’est pas passé à l’heure.',
    answer: 'en retard',
    fullSentence: 'Je suis en retard, le bus n’est pas passé à l’heure.',
    translationEs: 'Llego tarde, el autobús no pasó a su hora.',
    trapWarning: 'Usa siempre "être en retard" (no "arriver tard").'
  }
];

export function buildSeedFrenchCards(now: Date = new Date()): Card[] {
  const nowIso = now.toISOString();
  return RAW_FR_CARDS.map((item) => ({
    id: item.id,
    lang: 'fr',
    moduleId: item.moduleId,
    type: 'cloze',
    prompt: item.prompt,
    answer: item.answer,
    fullSentence: item.fullSentence,
    translationEs: item.translationEs,
    trapWarning: item.trapWarning,
    ttsLang: 'fr-FR',
    fsrs: createInitialFsrsState(now),
    createdAt: nowIso,
    updatedAt: nowIso
  }));
}
