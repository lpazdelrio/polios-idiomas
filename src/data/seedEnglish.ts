import type { ActiveSentenceDrill, Card, DiagnosticQuestion, Topic321 } from '../types/models';
import { createInitialFsrsState } from '../services/fsrsService';

export const EN_DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: 'en-diag-1',
    lang: 'en',
    skill: 'Past Simple vs. Present Perfect',
    prompt: 'Elige la opción natural: "I ___ to Rome twice, and I ___ there last October."',
    options: [
      'have been / went',
      'went / have been',
      'have gone / have went',
      'was / was going'
    ],
    correctIndex: 0,
    explanationEs:
      'Usamos Present Perfect ("have been") para experiencia acumulada sin fecha cerrada y Past Simple ("went") cuando fijamos un momento pasado ("last October").'
  },
  {
    id: 'en-diag-2',
    lang: 'en',
    skill: 'Collocations frecuentes',
    prompt: '¿Qué combinación suena natural en inglés para "tomar una decisión rápida"?',
    options: [
      'make a quick decision',
      'do a quick decision',
      'take a fast election',
      'get a quick choice'
    ],
    correctIndex: 0,
    explanationEs:
      'En inglés "decision" va con "make" ("make a decision"), nunca con "do".'
  },
  {
    id: 'en-diag-3',
    lang: 'en',
    skill: 'Phrasal Verbs cotidianos',
    prompt: 'En una reunión dices: "Let’s ___ the meeting until Thursday." (posponer)',
    options: ['put off', 'put out', 'take off', 'give up'],
    correctIndex: 0,
    explanationEs:
      '"Put off" significa posponer; "put out" es apagar fuego/luz y "give up" es rendirse.'
  },
  {
    id: 'en-diag-4',
    lang: 'en',
    skill: 'Connected Speech (comprensión oral)',
    prompt: 'Cuando un nativo dice rápido "I’m gonna grab a bite, wanna come?", ¿qué está diciendo realmente?',
    options: [
      'I am going to get something to eat, do you want to come?',
      'I have got a bike, when are you coming?',
      'I am going to buy a ticket, will you come?',
      'I want to go back, are you coming?'
    ],
    correctIndex: 0,
    explanationEs:
      '"gonna" = going to, "wanna" = want to, y "grab a bite" es una expresión muy natural para comer algo rápido.'
  }
];

export const EN_ACTIVE_DRILLS: ActiveSentenceDrill[] = [
  {
    id: 'en-drill-1',
    lang: 'en',
    promptEs: 'Llevo viviendo aquí desde 2021.',
    expectedAnswers: ["i've lived here since 2021", 'i have lived here since 2021', "i've been living here since 2021", 'i have been living here since 2021'],
    modelAnswer: "I've lived here since 2021.",
    hint: 'Usa Present Perfect ("I\'ve lived" o "I\'ve been living") + "since".'
  },
  {
    id: 'en-drill-2',
    lang: 'en',
    promptEs: 'Ayer se me olvidó llamar a mi jefe.',
    expectedAnswers: ['yesterday i forgot to call my boss', 'i forgot to call my boss yesterday'],
    modelAnswer: 'Yesterday I forgot to call my boss.',
    hint: 'Momento cerrado ("yesterday") -> Past Simple: "forgot to call".'
  },
  {
    id: 'en-drill-3',
    lang: 'en',
    promptEs: '¿Te importa si abro la ventana?',
    expectedAnswers: ['do you mind if i open the window', 'would you mind if i opened the window'],
    modelAnswer: 'Do you mind if I open the window?',
    hint: 'Estructura de cortesía: "Do you mind if I...?"'
  },
  {
    id: 'en-drill-4',
    lang: 'en',
    promptEs: 'Me acabo de dar cuenta de que dejé las llaves en casa.',
    expectedAnswers: [
      'i just realized i left my keys at home',
      "i've just realized i left my keys at home",
      'i just realised i left my keys at home',
      "i've just realised i left my keys at home"
    ],
    modelAnswer: "I've just realized I left my keys at home.",
    hint: 'Darse cuenta = "realize" (no "notice" ni "realize of").'
  },
  {
    id: 'en-drill-5',
    lang: 'en',
    promptEs: 'Estoy deseando verte el viernes.',
    expectedAnswers: [
      "i'm looking forward to seeing you on friday",
      'i am looking forward to seeing you on friday',
      'looking forward to seeing you on friday'
    ],
    modelAnswer: "I'm looking forward to seeing you on Friday.",
    hint: 'Tras "look forward to" siempre va verbo en "-ing": "seeing".'
  },
  {
    id: 'en-drill-6',
    lang: 'en',
    promptEs: 'Se nos ha acabado el café, tenemos que comprar más.',
    expectedAnswers: [
      "we've run out of coffee we need to buy more",
      'we ran out of coffee we need to buy more',
      "we've run out of coffee we have to buy more",
      'we are out of coffee we need to buy more'
    ],
    modelAnswer: "We've run out of coffee, we need to buy more.",
    hint: 'Phrasal verb clave: "run out of".'
  }
];

export const TOPICS_321: Topic321[] = [
  {
    id: 't321-en-01',
    lang: 'en',
    title: 'Tu rutina de mañana ideal frente a la real',
    cues: ['What time you wake up', 'One habit you want to change', 'How coffee or exercise affects your focus']
  },
  {
    id: 't321-en-02',
    lang: 'en',
    title: 'Un viaje memorable (Past Simple vs. Present Perfect)',
    cues: ['Where and when you went', 'Something unexpected that happened', 'Two things you have never tried yet']
  },
  {
    id: 't321-en-03',
    lang: 'en',
    title: 'Un problema técnico o laboral que resolviste',
    cues: ['What went wrong', 'Steps you took to figure it out', 'What you would do differently next time']
  },
  {
    id: 't321-en-04',
    lang: 'en',
    title: 'Por qué estás aprendiendo italiano e inglés a la vez',
    cues: ['Your main motivation', 'How you organize 40 or 80 minutes a day', 'Your biggest challenge so far']
  },
  {
    id: 't321-en-05',
    lang: 'en',
    title: 'Una película o serie que recomendarías sin spoilers',
    cues: ['The main premise', 'Why the characters work', 'Who would enjoy it most']
  },
  {
    id: 't321-en-06',
    lang: 'en',
    title: 'Trabajar desde casa vs. trabajar en oficina',
    cues: ['Productivity and distractions', 'Social connection', 'Your ideal weekly balance']
  },
  {
    id: 't321-en-07',
    lang: 'en',
    title: 'Una comida que sabes preparar muy bien',
    cues: ['Key ingredients', 'Step-by-step process', 'When you usually cook it']
  },
  {
    id: 't321-en-08',
    lang: 'en',
    title: 'Algo que solías creer hace 5 años y ya no crees',
    cues: ['What you used to think', 'What changed your mind', 'How it helps you today']
  },
  {
    id: 't321-en-09',
    lang: 'en',
    title: 'Cómo desconectas cuando tienes un día estresante',
    cues: ['Signs you are stressed', 'Quick reset habits', 'What never works for you']
  },
  {
    id: 't321-en-10',
    lang: 'en',
    title: 'Una ciudad a la que te gustaría mudarte seis meses',
    cues: ['Why that place attracts you', 'Daily life there', 'One practical obstacle to solve']
  },
  {
    id: 't321-en-11',
    lang: 'en',
    title: 'Un libro, podcast o artículo que te hizo pensar',
    cues: ['Main takeaway', 'One concrete example', 'How you applied it']
  },
  {
    id: 't321-en-12',
    lang: 'en',
    title: 'Tus planes realistas para los próximos seis meses',
    cues: ['Personal milestone', 'Language goal', 'One habit you will protect']
  },
  {
    id: 't321-it-01',
    lang: 'it',
    title: 'Presentati in italiano (chi sei, cosa fai, cosa ti piace)',
    cues: ['Nome, città e lavoro', 'Due cose che fai nel tempo libero', 'Perché studi italiano']
  },
  {
    id: 't321-it-02',
    lang: 'it',
    title: 'La tua giornata tipo dal mattino alla sera',
    cues: ['Colazione e lavoro', 'Pausa pranzo', 'Cosa fai la sera per rilassarti']
  },
  {
    id: 't321-fr-01',
    lang: 'fr',
    title: 'Présente-toi et raconte ton dernier week-end',
    cues: ['Qui tu es', 'Ce que tu as fait samedi', 'Tes projets pour cette semaine']
  }
];

interface SeedCardInput {
  id: string;
  moduleId: string;
  type: 'cloze' | 'phrase';
  prompt: string;
  answer: string;
  fullSentence: string;
  translationEs: string;
  trapWarning?: string;
}

const RAW_EN_CARDS: SeedCardInput[] = [
  // Connected speech (6)
  {
    id: 'en-m1-001',
    moduleId: 'en-m1',
    type: 'cloze',
    prompt: "I'm {{going to}} grab a quick coffee before the call.",
    answer: 'going to',
    fullSentence: "I'm going to grab a quick coffee before the call.",
    translationEs: 'Voy a pillar un café rápido antes de la llamada.',
    trapWarning: 'Connected speech: en habla natural suena como "I’m gonna grab a quick coffee".'
  },
  {
    id: 'en-m1-002',
    moduleId: 'en-m1',
    type: 'cloze',
    prompt: 'Do you {{want to}} walk home or take the metro?',
    answer: 'want to',
    fullSentence: 'Do you want to walk home or take the metro?',
    translationEs: '¿Quieres volver andando a casa o coger el metro?',
    trapWarning: 'Connected speech: suele enlazarse como "D’you wanna walk home...?"'
  },
  {
    id: 'en-m1-003',
    moduleId: 'en-m1',
    type: 'cloze',
    prompt: 'I {{should have}} checked the train schedule earlier.',
    answer: 'should have',
    fullSentence: 'I should have checked the train schedule earlier.',
    translationEs: 'Debería haber mirado el horario del tren antes.',
    trapWarning: 'Connected speech: "should have" se reduce a "shoulda" (/ˈʃʊdə/), nunca pronuncies "have" fuerte.'
  },
  {
    id: 'en-m1-004',
    moduleId: 'en-m1',
    type: 'cloze',
    prompt: 'It {{kind of}} makes sense once you see the full picture.',
    answer: 'kind of',
    fullSentence: 'It kind of makes sense once you see the full picture.',
    translationEs: 'En cierto modo tiene sentido cuando ves el panorama completo.',
    trapWarning: 'Connected speech: "kind of" se enlaza como "kinda". Muy útil para sonar fluido.'
  },
  {
    id: 'en-m1-005',
    moduleId: 'en-m1',
    type: 'cloze',
    prompt: 'I {{have got to}} finish this report by five.',
    answer: 'have got to',
    fullSentence: 'I have got to finish this report by five.',
    translationEs: 'Tengo que terminar este informe para las cinco.',
    trapWarning: 'Connected speech: "I’ve got to" se oye casi siempre como "I gotta".'
  },
  {
    id: 'en-m1-006',
    moduleId: 'en-m1',
    type: 'cloze',
    prompt: '{{Did you}} hear what happened at the airport yesterday?',
    answer: 'Did you',
    fullSentence: 'Did you hear what happened at the airport yesterday?',
    translationEs: '¿Escuchaste lo que pasó ayer en el aeropuerto?',
    trapWarning: 'Connected speech: "Did you" se fusiona en /ˈdɪdʒu/ ("didja").'
  },
  // Past Simple vs Present Perfect (7)
  {
    id: 'en-m2-007',
    moduleId: 'en-m2',
    type: 'cloze',
    prompt: "I {{haven't seen}} Laura since we finished university.",
    answer: "haven't seen",
    fullSentence: "I haven't seen Laura since we finished university.",
    translationEs: 'No he visto a Laura desde que terminamos la universidad.',
    trapWarning: 'Con "since + evento pasado" la cláusula principal va en Present Perfect, no en Present Simple.'
  },
  {
    id: 'en-m2-008',
    moduleId: 'en-m2',
    type: 'cloze',
    prompt: 'We {{moved}} to this neighborhood three years ago.',
    answer: 'moved',
    fullSentence: 'We moved to this neighborhood three years ago.',
    translationEs: 'Nos mudamos a este barrio hace tres años.',
    trapWarning: 'Siempre que aparezca "ago", usa Past Simple ("moved"), nunca Present Perfect.'
  },
  {
    id: 'en-m2-009',
    moduleId: 'en-m2',
    type: 'cloze',
    prompt: 'Have you {{ever tried}} making fresh pasta from scratch?',
    answer: 'ever tried',
    fullSentence: 'Have you ever tried making fresh pasta from scratch?',
    translationEs: '¿Has probado alguna vez a hacer pasta fresca desde cero?',
    trapWarning: 'Experiencias vitales sin fecha: "Have you ever + participio".'
  },
  {
    id: 'en-m2-010',
    moduleId: 'en-m2',
    type: 'cloze',
    prompt: 'She {{has worked}} here for six months and already leads two projects.',
    answer: 'has worked',
    fullSentence: 'She has worked here for six months and already leads two projects.',
    translationEs: 'Lleva trabajando aquí seis meses y ya lidera dos proyectos.',
    trapWarning: 'Evita traducir "lleva trabajando" con Present Simple ("She works here for..."); usa Present Perfect.'
  },
  {
    id: 'en-m2-011',
    moduleId: 'en-m2',
    type: 'cloze',
    prompt: 'Last weekend we {{went}} hiking and got caught in the rain.',
    answer: 'went',
    fullSentence: 'Last weekend we went hiking and got caught in the rain.',
    translationEs: 'El fin de semana pasado fuimos de senderismo y nos pilló la lluvia.',
    trapWarning: '"Last weekend" es tiempo cerrado -> Past Simple obligatorio.'
  },
  {
    id: 'en-m2-012',
    moduleId: 'en-m2',
    type: 'cloze',
    prompt: "I've {{just finished}} the book you lent me.",
    answer: 'just finished',
    fullSentence: "I've just finished the book you lent me.",
    translationEs: 'Acabo de terminar el libro que me prestaste.',
    trapWarning: 'Para "acabar de + infinitivo", usa "have just + participio" (no "finish of").'
  },
  {
    id: 'en-m2-013',
    moduleId: 'en-m2',
    type: 'cloze',
    prompt: 'They {{still haven’t decided}} whether to accept the offer.',
    answer: 'still haven’t decided',
    fullSentence: 'They still haven’t decided whether to accept the offer.',
    translationEs: 'Todavía no han decidido si aceptar la oferta.',
    trapWarning: '"Still" va ANTES del auxiliar negativo ("still haven’t"), mientras "yet" va al final.'
  },
  // Collocations (6)
  {
    id: 'en-m3-014',
    moduleId: 'en-m3',
    type: 'cloze',
    prompt: 'Let’s {{make an appointment}} for next Tuesday morning.',
    answer: 'make an appointment',
    fullSentence: 'Let’s make an appointment for next Tuesday morning.',
    translationEs: 'Pidamos cita para el próximo martes por la mañana.',
    trapWarning: 'Collocation fija: "make an appointment" (nunca "do" ni "ask a date").'
  },
  {
    id: 'en-m3-015',
    moduleId: 'en-m3',
    type: 'cloze',
    prompt: 'You need to {{pay close attention}} to the wording in the contract.',
    answer: 'pay close attention',
    fullSentence: 'You need to pay close attention to the wording in the contract.',
    translationEs: 'Tienes que prestar mucha atención a la redacción del contrato.',
    trapWarning: 'En inglés se "paga" atención ("pay attention"), no se "presta" ("lend").'
  },
  {
    id: 'en-m3-016',
    moduleId: 'en-m3',
    type: 'cloze',
    prompt: 'Heavy rain {{caused a delay}} on the commuter line.',
    answer: 'caused a delay',
    fullSentence: 'Heavy rain caused a delay on the commuter line.',
    translationEs: 'La lluvia intensa provocó un retraso en la línea de cercanías.',
    trapWarning: 'Lluvia intensa = "heavy rain" (no "strong rain").'
  },
  {
    id: 'en-m3-017',
    moduleId: 'en-m3',
    type: 'cloze',
    prompt: 'I’d rather {{take a short break}} now and come back with fresh eyes.',
    answer: 'take a short break',
    fullSentence: 'I’d rather take a short break now and come back with fresh eyes.',
    translationEs: 'Prefiero tomarme un descanso corto ahora y volver con la mente despejada.',
    trapWarning: '"I’d rather + infinitivo sin to" es mucho más natural que "I prefer to...".'
  },
  {
    id: 'en-m3-018',
    moduleId: 'en-m3',
    type: 'cloze',
    prompt: 'We {{reached an agreement}} after twenty minutes of discussion.',
    answer: 'reached an agreement',
    fullSentence: 'We reached an agreement after twenty minutes of discussion.',
    translationEs: 'Llegamos a un acuerdo tras veinte minutos de conversación.',
    trapWarning: '"Reach an agreement" (o "come to an agreement"); evita "arrive to an agreement".'
  },
  {
    id: 'en-m3-019',
    moduleId: 'en-m3',
    type: 'cloze',
    prompt: 'It’s {{worth mentioning}} that the museum is free on Sundays.',
    answer: 'worth mentioning',
    fullSentence: 'It’s worth mentioning that the museum is free on Sundays.',
    translationEs: 'Merece la pena mencionar que el museo es gratis los domingos.',
    trapWarning: 'Después de "worth" siempre va gerundio (-ing): "worth visiting / mentioning".'
  },
  // Phrasal verbs cotidianos (6)
  {
    id: 'en-m4-020',
    moduleId: 'en-m4',
    type: 'cloze',
    prompt: 'Can we {{put off}} the dentist visit until next week?',
    answer: 'put off',
    fullSentence: 'Can we put off the dentist visit until next week?',
    translationEs: '¿Podemos posponer la visita al dentista hasta la semana que viene?',
    trapWarning: '"Put off" = posponer. Muy usado en conversación diaria.'
  },
  {
    id: 'en-m4-021',
    moduleId: 'en-m4',
    type: 'cloze',
    prompt: 'It took me ten minutes to {{figure out}} how the ticket machine works.',
    answer: 'figure out',
    fullSentence: 'It took me ten minutes to figure out how the ticket machine works.',
    translationEs: 'Tardé diez minutos en descifrar cómo funciona la máquina de billetes.',
    trapWarning: '"Figure out" = resolver / entender tras pensar. Más natural que "discover".'
  },
  {
    id: 'en-m4-022',
    moduleId: 'en-m4',
    type: 'cloze',
    prompt: 'We’ve {{run out of}} olive oil, so I’ll stop by the shop.',
    answer: 'run out of',
    fullSentence: 'We’ve run out of olive oil, so I’ll stop by the shop.',
    translationEs: 'Se nos ha acabado el aceite de oliva, así que pasaré por la tienda.',
    trapWarning: '"Run out of + sustantivo" = quedarse sin algo.'
  },
  {
    id: 'en-m4-023',
    moduleId: 'en-m4',
    type: 'cloze',
    prompt: 'I {{ran into}} an old colleague while waiting for the bus.',
    answer: 'ran into',
    fullSentence: 'I ran into an old colleague while waiting for the bus.',
    translationEs: 'Me topé por casualidad con un antiguo compañero esperando el autobús.',
    trapWarning: '"Run into someone" = encontrarse con alguien por casualidad.'
  },
  {
    id: 'en-m4-024',
    moduleId: 'en-m4',
    type: 'cloze',
    prompt: 'Let’s {{catch up}} over lunch sometime next week.',
    answer: 'catch up',
    fullSentence: 'Let’s catch up over lunch sometime next week.',
    translationEs: 'Pongámonos al día comiendo juntos algún día la semana que viene.',
    trapWarning: '"Catch up" = ponerse al día con alguien o con trabajo atrasado.'
  },
  {
    id: 'en-m4-025',
    moduleId: 'en-m4',
    type: 'cloze',
    prompt: 'The plan {{turned out}} much better than we expected.',
    answer: 'turned out',
    fullSentence: 'The plan turned out much better than we expected.',
    translationEs: 'El plan resultó mucho mejor de lo que esperábamos.',
    trapWarning: '"Turn out" = resultar al final (evita traducir literalmente "resulted").'
  }
];

export function buildSeedEnglishCards(now: Date = new Date()): Card[] {
  const nowIso = now.toISOString();
  return RAW_EN_CARDS.map((item) => ({
    id: item.id,
    lang: 'en',
    moduleId: item.moduleId,
    type: item.type,
    prompt: item.prompt,
    answer: item.answer,
    fullSentence: item.fullSentence,
    translationEs: item.translationEs,
    trapWarning: item.trapWarning,
    ttsLang: 'en-US',
    fsrs: createInitialFsrsState(now),
    createdAt: nowIso,
    updatedAt: nowIso
  }));
}
