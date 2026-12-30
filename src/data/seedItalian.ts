import type { Card } from '../types/models';
import { createInitialFsrsState } from '../services/fsrsService';

interface SeedItalianCardInput {
  id: string;
  moduleId: string;
  type: 'cloze' | 'phrase';
  prompt: string;
  answer: string;
  fullSentence: string;
  translationEs: string;
  trapWarning?: string;
}

const RAW_IT_CARDS: SeedItalianCardInput[] = [
  // M0 — Supervivencia, fonética y cortesía natural (12 tarjetas)
  {
    id: 'it-m0-001',
    moduleId: 'it-m0',
    type: 'cloze',
    prompt: 'Buongiorno! {{Vorrei}} un caffè macchiato e un bicchiere d’acqua, per favore.',
    answer: 'Vorrei',
    fullSentence: 'Buongiorno! Vorrei un caffè macchiato e un bicchiere d’acqua, per favore.',
    translationEs: '¡Buenos días! Quisiera un café cortado y un vaso de agua, por favor.',
    trapWarning: 'Anti-Itañol: usa "Vorrei" (quisiera) en bares y tiendas; "Voglio" suena brusco.'
  },
  {
    id: 'it-m0-002',
    moduleId: 'it-m0',
    type: 'cloze',
    prompt: 'Scusi, {{dove si trova}} la stazione dei treni?',
    answer: 'dove si trova',
    fullSentence: 'Scusi, dove si trova la stazione dei treni?',
    translationEs: 'Disculpe, ¿dónde está la estación de trenes?',
    trapWarning: 'Fonética: "stazione" se pronuncia con /ts/ fuerte (statsióne), no como z española.'
  },
  {
    id: 'it-m0-003',
    moduleId: 'it-m0',
    type: 'cloze',
    prompt: 'Piacere di conoscerti! {{Mi chiamo}} Luca e vengo dalla Spagna.',
    answer: 'Mi chiamo',
    fullSentence: 'Piacere di conoscerti! Mi chiamo Luca e vengo dalla Spagna.',
    translationEs: '¡Encantado de conocerte! Me llamo Luca y vengo de España.',
    trapWarning: 'Fonética: "ch + i" suena /k/ ("kiámo"), nunca /ch/. "gn" en "Spagna" suena como la ñ.'
  },
  {
    id: 'it-m0-004',
    moduleId: 'it-m0',
    type: 'cloze',
    prompt: 'Non ho capito bene, può {{ripetere}} più lentamente?',
    answer: 'ripetere',
    fullSentence: 'Non ho capito bene, può ripetere più lentamente?',
    translationEs: 'No he entendido bien, ¿puede repetir más despacio?',
    trapWarning: 'Anti-Itañol: "capire" es entender ("non ho capito", no "non ho inteso").'
  },
  {
    id: 'it-m0-005',
    moduleId: 'it-m0',
    type: 'cloze',
    prompt: 'Quanto {{costa}} il biglietto di andata e ritorno?',
    answer: 'costa',
    fullSentence: 'Quanto costa il biglietto di andata e ritorno?',
    translationEs: '¿Cuánto cuesta el billete de ida y vuelta?',
    trapWarning: 'Fonética: "gli" en "biglietto" es sonido palatal suave (similar a ll), y la doble "tt" se marca con pausa.'
  },
  {
    id: 'it-m0-006',
    moduleId: 'it-m0',
    type: 'cloze',
    prompt: 'Scusa il ritardo, c’era {{molto traffico}} in centro.',
    answer: 'molto traffico',
    fullSentence: 'Scusa il ritardo, c’era molto traffico in centro.',
    translationEs: 'Perdona el retraso, había mucho tráfico en el centro.',
    trapWarning: 'Fonética: marca bien la doble "ff" en "traffico" y la "c" dulce /ch/ en "centro".'
  },
  {
    id: 'it-m0-007',
    moduleId: 'it-m0',
    type: 'cloze',
    prompt: 'A che ora {{chiude}} la farmacia oggi?',
    answer: 'chiude',
    fullSentence: 'A che ora chiude la farmacia oggi?',
    translationEs: '¿A qué hora cierra la farmacia hoy?',
    trapWarning: 'Fonética: "chiude" suena /kiúde/. Anti-Itañol: "cerrar" es "chiudere", nunca "serrare".'
  },
  {
    id: 'it-m0-008',
    moduleId: 'it-m0',
    type: 'cloze',
    prompt: 'Posso pagare con la {{carta}} o solo in contanti?',
    answer: 'carta',
    fullSentence: 'Posso pagare con la carta o solo in contanti?',
    translationEs: '¿Puedo pagar con tarjeta o solo en efectivo?',
    trapWarning: 'Anti-Itañol: "efectivo" es "in contanti"; "carta" significa tanto tarjeta como papel.'
  },
  {
    id: 'it-m0-009',
    moduleId: 'it-m0',
    type: 'cloze',
    prompt: 'Grazie mille per l’aiuto! — {{Di niente}}, figurati!',
    answer: 'Di niente',
    fullSentence: 'Grazie mille per l’aiuto! — Di niente, figurati!',
    translationEs: '¡Muchas gracias por la ayuda! — ¡De nada, faltaría más!',
    trapWarning: '"Figurati" (tú) / "Si figuri" (usted) es una respuesta súper natural en Italia.'
  },
  {
    id: 'it-m0-010',
    moduleId: 'it-m0',
    type: 'cloze',
    prompt: 'Ho bisogno di {{prendere}} l’autobus numero venti.',
    answer: 'prendere',
    fullSentence: 'Ho bisogno di prendere l’autobus numero venti.',
    translationEs: 'Necesito coger el autobús número veinte.',
    trapWarning: 'Anti-Itañol: para transporte, café o comida usa siempre "prendere", nunca "cogliere".'
  },
  {
    id: 'it-m0-011',
    moduleId: 'it-m0',
    type: 'cloze',
    prompt: 'Mi dispiace, oggi non {{posso}} venire a cena.',
    answer: 'posso',
    fullSentence: 'Mi dispiace, oggi non posso venire a cena.',
    translationEs: 'Lo siento, hoy no puedo venir a cenar.',
    trapWarning: 'Fonética: doble "ss" en "posso" (puedo) vs. "poso" (apoyo). La duración importa.'
  },
  {
    id: 'it-m0-012',
    moduleId: 'it-m0',
    type: 'cloze',
    prompt: 'C’è un supermercato {{qui vicino}}?',
    answer: 'qui vicino',
    fullSentence: 'C’è un supermercato qui vicino?',
    translationEs: '¿Hay un supermercado cerca de aquí?',
    trapWarning: 'Anti-Itañol: "vicino" significa "cerca" (y también "vecino"); "cerca" en italiano es del verbo buscar.'
  },

  // M1 — Rutina, presente, falsos amigos críticos y frases completas (18 tarjetas)
  {
    id: 'it-m1-001',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'Ogni mattina mi sveglio alle sette e {{faccio colazione}} con calma.',
    answer: 'faccio colazione',
    fullSentence: 'Ogni mattina mi sveglio alle sette e faccio colazione con calma.',
    translationEs: 'Cada mañana me despierto a las siete y desayuno con calma.',
    trapWarning: 'Anti-Itañol: desayunar es "fare colazione" (no existe el verbo "desayunare").'
  },
  {
    id: 'it-m1-002',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'Devo {{guardare}} meglio questo documento prima di firmarlo.',
    answer: 'guardare',
    fullSentence: 'Devo guardare meglio questo documento prima di firmarlo.',
    translationEs: 'Tengo que mirar mejor este documento antes de firmarlo.',
    trapWarning: 'Falso amigo: "guardare" es MIRAR, nunca guardar. Para guardar usa "conservare" o "salvare".'
  },
  {
    id: 'it-m1-003',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'Ti aspetto davanti al bar, {{non fare tardi}}!',
    answer: 'non fare tardi',
    fullSentence: 'Ti aspetto davanti al bar, non fare tardi!',
    translationEs: 'Te espero delante del bar, ¡no llegues tarde!',
    trapWarning: 'Anti-Itañol: "aspettare" es esperar; "sperare" es tener esperanza.'
  },
  {
    id: 'it-m1-004',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'Stasera voglio {{uscire}} con i miei amici in centro.',
    answer: 'uscire',
    fullSentence: 'Stasera voglio uscire con i miei amici in centro.',
    translationEs: 'Esta noche quiero salir con mis amigos al centro.',
    trapWarning: "Anti-Itañol: 'salire' significa SUBIR, nunca salir. Para salir usa siempre 'uscire'."
  },
  {
    id: 'it-m1-005',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'Per andare in ufficio devo {{salire}} al quarto piano.',
    answer: 'salire',
    fullSentence: 'Per andare in ufficio devo salire al quarto piano.',
    translationEs: 'Para ir a la oficina tengo que subir a la cuarta planta.',
    trapWarning: 'Falso amigo: "salire" = subir. "Ufficio" = oficina (no "oficio").'
  },
  {
    id: 'it-m1-006',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'Il mio {{ufficio}} è a dieci minuti a piedi da casa.',
    answer: 'ufficio',
    fullSentence: 'Il mio ufficio è a dieci minuti a piedi da casa.',
    translationEs: 'Mi oficina está a diez minutos a pie de casa.',
    trapWarning: 'Falso amigo: "officina" en italiano es un TALLER mecánico; oficina es "ufficio".'
  },
  {
    id: 'it-m1-007',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'Nel pomeriggio vado in {{palestra}} per allenarmi un’ora.',
    answer: 'palestra',
    fullSentence: 'Nel pomeriggio vado in palestra per allenarmi un’ora.',
    translationEs: 'Por la tarde voy al gimnasio a entrenar una hora.',
    trapWarning: 'Anti-Itañol: gimnasio es "palestra" (no "ginnasio", que en Italia era un instituto clásico).'
  },
  {
    id: 'it-m1-008',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'Ho lasciato la giacca nella {{camera}} da letto.',
    answer: 'camera',
    fullSentence: 'Ho lasciato la giacca nella camera da letto.',
    translationEs: 'He dejado la chaqueta en el dormitorio.',
    trapWarning: 'Falso amigo: "camera" es habitación; cámara de fotos es "macchina fotografica".'
  },
  {
    id: 'it-m1-009',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'Questo piatto è buonissimo, non ha bisogno di altro {{sale}}.',
    answer: 'sale',
    fullSentence: 'Questo piatto è buonissimo, non ha bisogno di altro sale.',
    translationEs: 'Este plato está buenísimo, no necesita más sal.',
    trapWarning: 'Género opuesto al español: en italiano es masculino ("il sale", "il latte", "il miele").'
  },
  {
    id: 'it-m1-010',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'Ho dimenticato le chiavi sulla {{scrivania}}.',
    answer: 'scrivania',
    fullSentence: 'Ho dimenticato le chiavi sulla scrivania.',
    translationEs: 'He olvidado las llaves encima del escritorio.',
    trapWarning: 'Anti-Itañol: olvidar es "dimenticare" (no "olvidare").'
  },
  {
    id: 'it-m1-011',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'Stasera non cucino: ordiniamo una pizza o andiamo a {{cena}} fuori?',
    answer: 'cena',
    fullSentence: 'Stasera non cucino: ordiniamo una pizza o andiamo a cena fuori?',
    translationEs: 'Esta noche no cocino: ¿pedimos una pizza o salimos a cenar?',
    trapWarning: 'Fonética: "cena" suena /chéna/ (c + e = ch), nunca /théna/ ni /séna/.'
  },
  {
    id: 'it-m1-012',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'Mia sorella vive in un appartamento molto {{luminoso}}.',
    answer: 'luminoso',
    fullSentence: 'Mia sorella vive in un appartamento molto luminoso.',
    translationEs: 'Mi hermana vive en un piso muy luminoso.',
    trapWarning: 'Anti-Itañol: con familia singular (mia sorella, mio fratello) NO se pone artículo delante.'
  },
  {
    id: 'it-m1-013',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'In Italia il {{burro}} si usa molto nei dolci del nord.',
    answer: 'burro',
    fullSentence: 'In Italia il burro si usa molto nei dolci del nord.',
    translationEs: 'En Italia la mantequilla se usa mucho en los postres del norte.',
    trapWarning: 'Falso amigo clásico: "burro" = mantequilla. El animal es "asino".'
  },
  {
    id: 'it-m1-014',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'Mi fa male la schiena perché sono stato seduto {{tutto il giorno}}.',
    answer: 'tutto il giorno',
    fullSentence: 'Mi fa male la schiena perché sono stato seduto tutto il giorno.',
    translationEs: 'Me duele la espalda porque he estado sentado todo el día.',
    trapWarning: 'Anti-Itañol: "schiena" = espalda (/skiéna/); "esquina" es "angolo".'
  },
  {
    id: 'it-m1-015',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'Quando piove preferisco {{restare}} a casa a leggere.',
    answer: 'restare',
    fullSentence: 'Quando piove preferisco restare a casa a leggere.',
    translationEs: 'Cuando llueve prefiero quedarme en casa leyendo.',
    trapWarning: 'Anti-Itañol: "restare" o "rimanere" = quedarse (no "quedarsi").'
  },
  {
    id: 'it-m1-016',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'Ho comprato un {{negozio}}? No, ho comprato il pane in quel {{negozio}}!',
    answer: 'negozio',
    fullSentence: 'Ho comprato il pane in quel negozio!',
    translationEs: '¡Compré el pan en esa tienda!',
    trapWarning: 'Falso amigo: "negozio" es tienda; "tenda" en italiano significa cortina o tienda de campaña.'
  },
  {
    id: 'it-m1-017',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'Puoi {{spegnere}} la luce quando esci dalla stanza?',
    answer: 'spegnere',
    fullSentence: 'Puoi spegnere la luce quando esci dalla stanza?',
    translationEs: '¿Puedes apagar la luz cuando salgas de la habitación?',
    trapWarning: 'Fonética: "gn" suena /ñ/ ("spéñere"). "Uscire" en presente: io esco, tu esci.'
  },
  {
    id: 'it-m1-018',
    moduleId: 'it-m1',
    type: 'cloze',
    prompt: 'Sabato scorso siamo {{andati}} al mare con gli amici.',
    answer: 'andati',
    fullSentence: 'Sabato scorso siamo andati al mare con gli amici.',
    translationEs: 'El sábado pasado fuimos a la playa con los amigos.',
    trapWarning: 'Anti-Itañol: en passato prossimo con verbos de movimiento ("andare", "venire", "uscire") el auxiliar es ESSERE, no avere.'
  }
];

export function buildSeedItalianCards(now: Date = new Date()): Card[] {
  const nowIso = now.toISOString();
  return RAW_IT_CARDS.map((item) => ({
    id: item.id,
    lang: 'it',
    moduleId: item.moduleId,
    type: item.type,
    prompt: item.prompt,
    answer: item.answer,
    fullSentence: item.fullSentence,
    translationEs: item.translationEs,
    trapWarning: item.trapWarning,
    ttsLang: 'it-IT',
    fsrs: createInitialFsrsState(now),
    createdAt: nowIso,
    updatedAt: nowIso
  }));
}
