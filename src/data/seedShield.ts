import type { FalseFriendItem, PhoneticRule } from '../types/models';

export const IT_PHONETIC_RULES: PhoneticRule[] = [
  {
    id: 'it-phon-doubles',
    lang: 'it',
    pattern: 'Consonantes dobles (bb, cc, ff, ll, mm, nn, pp, rr, ss, tt)',
    title: 'Dobles consonantes: sostén el sonido un instante extra',
    ruleEs:
      'En italiano una consonante doble cambia el significado de la palabra. Haz una micro-pausa o alarga la consonante antes de soltar la vocal siguiente.',
    examples: [
      { word: 'caffè', tip: 'Sostén la "ff" antes de "è"' },
      { word: 'notte', tip: 'Pausa breve en la "tt": not-te' },
      { word: 'capelli', tip: 'Pelo (ll doble)' }
    ],
    contrastPair: {
      a: 'casa',
      meaningA: 'casa',
      b: 'cassa',
      meaningB: 'caja (de cobrar)'
    }
  },
  {
    id: 'it-phon-ce-ci-che-chi',
    lang: 'it',
    pattern: 'ce / ci  vs.  che / chi',
    title: 'C dulce (/ch/) frente a C dura (/k/)',
    ruleEs:
      'CE y CI se pronuncian siempre como la "ch" española ("che", "chi"). La "h" endurece el sonido: CHE suena /ke/ y CHI suena /ki/. Nunca suenan como "z" o "s".',
    examples: [
      { word: 'cena', tip: 'Suena /chéna/' },
      { word: 'cinema', tip: 'Suena /chínema/' },
      { word: 'chiesa', tip: 'Suena /kiésa/ (iglesia)' },
      { word: 'amiche', tip: 'Suena /amíke/ (amigas)' }
    ],
    contrastPair: {
      a: 'cina',
      meaningA: 'China (/chína/)',
      b: 'china',
      meaningB: 'inclinada (/kína/)'
    }
  },
  {
    id: 'it-phon-ge-gi-ghe-ghi',
    lang: 'it',
    pattern: 'ge / gi  vs.  ghe / ghi',
    title: 'G dulce (/dy/) frente a G dura (/g/)',
    ruleEs:
      'GE y GI suenan suaves y vibrantes (como la "j" inglesa de "job"). GHE y GHI llevan "h" para sonar fuertes como en "guerra" o "guitarra".',
    examples: [
      { word: 'gelato', tip: 'Suena /dyeláto/ (nunca "jelato")' },
      { word: 'giorno', tip: 'Suena /dyórno/' },
      { word: 'spaghetti', tip: 'Suena /spaguétti/' },
      { word: 'ghiaccio', tip: 'Suena /guiách-cho/ (hielo)' }
    ]
  },
  {
    id: 'it-phon-gl-gn-sc',
    lang: 'it',
    pattern: 'gli  /  gn  /  sce-sci',
    title: 'Los 3 dígrafos estrella del italiano',
    ruleEs:
      'GN suena exactamente como nuestra "ñ". GLI es una "ll" suave palatal. SCE y SCI suenan como "sh" inglesa ("she", "shi"), mientras SCHE/SCHI suenan /ske/ /ski/.',
    examples: [
      { word: 'famiglia', tip: 'gli = sonido palatal suave' },
      { word: 'bagno', tip: 'gn = ñ (/báño/)' },
      { word: 'pesce', tip: 'sce = /péshe/ (pescado)' },
      { word: 'uscire', tip: 'sci = /ushíre/ (salir)' },
      { word: 'schiena', tip: 'schi = /skiéna/ (espalda)' }
    ]
  }
];

export interface AntitanolComparisonRow {
  id: string;
  intentEs: string;
  itanolTrap: string;
  italianNatural: string;
  why: string;
}

export const ANTITANOL_TABLE: AntitanolComparisonRow[] = [
  {
    id: 'anti-1',
    intentEs: 'Salir de casa',
    itanolTrap: 'salire di casa',
    italianNatural: 'uscire di casa',
    why: '"Salire" significa subir (escaleras, bus, precios).'
  },
  {
    id: 'anti-2',
    intentEs: 'Desayunar',
    itanolTrap: 'desayunare',
    italianNatural: 'fare colazione',
    why: 'Expresión fija con el verbo "fare".'
  },
  {
    id: 'anti-3',
    intentEs: 'Coger un autobús / café',
    itanolTrap: 'cogliere l’autobus',
    italianNatural: 'prendere l’autobus',
    why: '"Cogliere" es recolectar flores o fruta.'
  },
  {
    id: 'anti-4',
    intentEs: 'Quedarse en casa',
    itanolTrap: 'quedarsi a casa',
    italianNatural: 'restare / rimanere a casa',
    why: 'Usa "restare" o "rimanere".'
  },
  {
    id: 'anti-5',
    intentEs: 'Mirar algo',
    itanolTrap: 'mirare qualcosa',
    italianNatural: 'guardare qualcosa',
    why: '"Guardare" = mirar; guardar es "conservare" o "salvare".'
  },
  {
    id: 'anti-6',
    intentEs: 'Ir a la oficina',
    itanolTrap: 'andare in officina',
    italianNatural: 'andare in ufficio',
    why: '"Officina" es un taller mecánico.'
  },
  {
    id: 'anti-7',
    intentEs: 'Esperar a alguien',
    itanolTrap: 'sperare qualcuno',
    italianNatural: 'aspettare qualcuno',
    why: '"Sperare" es tener esperanza; esperar físicamente es "aspettare".'
  },
  {
    id: 'anti-8',
    intentEs: 'Olvidar las llaves',
    itanolTrap: 'olvidare le chiavi',
    italianNatural: 'dimenticare le chiavi',
    why: 'Verbo estándar: "dimenticare".'
  }
];

export const FALSE_FRIENDS: FalseFriendItem[] = [
  // ES - IT
  {
    id: 'ff-esit-01',
    pair: 'ES-IT',
    wordA: 'salir (ES)',
    meaningA: 'ir hacia fuera',
    trapWord: 'salire (IT)',
    actualMeaning: 'subir',
    naturalAlternative: 'uscire',
    exampleSentence: 'Stasera voglio uscire con i miei amici.',
    ttsLang: 'it-IT'
  },
  {
    id: 'ff-esit-02',
    pair: 'ES-IT',
    wordA: 'burro (ES)',
    meaningA: 'asno',
    trapWord: 'burro (IT)',
    actualMeaning: 'mantequilla',
    naturalAlternative: 'asino (animal)',
    exampleSentence: 'Preferisco il pane tostato con un po’ di burro.',
    ttsLang: 'it-IT'
  },
  {
    id: 'ff-esit-03',
    pair: 'ES-IT',
    wordA: 'guardar (ES)',
    meaningA: 'conservar / salvar',
    trapWord: 'guardare (IT)',
    actualMeaning: 'mirar / ver',
    naturalAlternative: 'conservare / salvare',
    exampleSentence: 'Devo guardare questo video con attenzione.',
    ttsLang: 'it-IT'
  },
  {
    id: 'ff-esit-04',
    pair: 'ES-IT',
    wordA: 'oficina (ES)',
    meaningA: 'despacho / oficina',
    trapWord: 'officina (IT)',
    actualMeaning: 'taller mecánico',
    naturalAlternative: 'ufficio',
    exampleSentence: 'Lavoro in ufficio dal lunedì al venerdì.',
    ttsLang: 'it-IT'
  },
  {
    id: 'ff-esit-05',
    pair: 'ES-IT',
    wordA: 'tienda (ES)',
    meaningA: 'comercio',
    trapWord: 'tenda (IT)',
    actualMeaning: 'cortina o tienda de campaña',
    naturalAlternative: 'negozio',
    exampleSentence: 'Questo negozio chiude alle venti.',
    ttsLang: 'it-IT'
  },
  {
    id: 'ff-esit-06',
    pair: 'ES-IT',
    wordA: 'embarazada (ES)',
    meaningA: 'gestante',
    trapWord: 'imbarazzata (IT)',
    actualMeaning: 'avergonzada / incómoda',
    naturalAlternative: 'incinta',
    exampleSentence: 'Ero un po’ imbarazzato quando ho sbagliato nome.',
    ttsLang: 'it-IT'
  },
  {
    id: 'ff-esit-07',
    pair: 'ES-IT',
    wordA: 'aceite (ES)',
    meaningA: 'aceite de cocina',
    trapWord: 'aceto (IT)',
    actualMeaning: 'vinagre',
    naturalAlternative: 'olio',
    exampleSentence: 'Condisco l’insalata con olio d’oliva e un po’ di aceto.',
    ttsLang: 'it-IT'
  },
  {
    id: 'ff-esit-08',
    pair: 'ES-IT',
    wordA: 'largo (ES)',
    meaningA: 'extenso en longitud',
    trapWord: 'largo (IT)',
    actualMeaning: 'ancho',
    naturalAlternative: 'lungo',
    exampleSentence: 'È stato un viaggio molto lungo ma bello.',
    ttsLang: 'it-IT'
  },
  // IT - FR (Escudo Fase 3)
  {
    id: 'ff-itfr-01',
    pair: 'IT-FR',
    wordA: 'fermare (IT)',
    meaningA: 'detener / parar',
    trapWord: 'fermer (FR)',
    actualMeaning: 'cerrar',
    naturalAlternative: 'arrêter (detener en FR)',
    exampleSentence: 'Tu peux fermer la porte, s’il te plaît ?',
    ttsLang: 'fr-FR'
  },
  {
    id: 'ff-itfr-02',
    pair: 'IT-FR',
    wordA: 'salire (IT)',
    meaningA: 'subir',
    trapWord: 'salir (FR)',
    actualMeaning: 'ensuciar',
    naturalAlternative: 'monter (subir en FR)',
    exampleSentence: 'Il faut monter au troisième étage.',
    ttsLang: 'fr-FR'
  },
  {
    id: 'ff-itfr-03',
    pair: 'IT-FR',
    wordA: 'magazzino (IT)',
    meaningA: 'almacén / depósito',
    trapWord: 'magasin (FR)',
    actualMeaning: 'tienda / comercio',
    naturalAlternative: 'entrepôt (almacén en FR)',
    exampleSentence: 'J’ai trouvé ce manteau dans un petit magasin.',
    ttsLang: 'fr-FR'
  },
  {
    id: 'ff-itfr-04',
    pair: 'IT-FR',
    wordA: 'guardare (IT)',
    meaningA: 'mirar',
    trapWord: 'garder (FR)',
    actualMeaning: 'guardar / cuidar',
    naturalAlternative: 'regarder (mirar en FR)',
    exampleSentence: 'Je regarde un film français ce soir.',
    ttsLang: 'fr-FR'
  },
  {
    id: 'ff-itfr-05',
    pair: 'IT-FR',
    wordA: 'camera (IT)',
    meaningA: 'habitación',
    trapWord: 'caméra (FR)',
    actualMeaning: 'cámara de vídeo',
    naturalAlternative: 'chambre (habitación en FR)',
    exampleSentence: 'Ma chambre donne sur une rue calme.',
    ttsLang: 'fr-FR'
  },
  {
    id: 'ff-itfr-06',
    pair: 'IT-FR',
    wordA: 'attesa / aspettare (IT)',
    meaningA: 'esperar',
    trapWord: 'attendre (FR)',
    actualMeaning: 'esperar (NO atender)',
    naturalAlternative: 's’occuper de (atender)',
    exampleSentence: 'Je t’attends devant la gare.',
    ttsLang: 'fr-FR'
  },
  // ES - FR
  {
    id: 'ff-esfr-01',
    pair: 'ES-FR',
    wordA: 'entender (ES)',
    meaningA: 'comprender',
    trapWord: 'entendre (FR)',
    actualMeaning: 'oír / escuchar',
    naturalAlternative: 'comprendre',
    exampleSentence: 'Je t’entends bien, mais je ne comprends pas ce mot.',
    ttsLang: 'fr-FR'
  },
  {
    id: 'ff-esfr-02',
    pair: 'ES-FR',
    wordA: 'subir (ES)',
    meaningA: 'ir hacia arriba',
    trapWord: 'subir (FR)',
    actualMeaning: 'sufrir / padecer',
    naturalAlternative: 'monter',
    exampleSentence: 'On va monter à pied jusqu’au belvédère.',
    ttsLang: 'fr-FR'
  }
];
