import type { Objective } from '../types/models';

interface SeedObjectiveInput {
  id: string;
  lang: 'en' | 'it' | 'fr';
  moduleId: string;
  moduleOrder: number;
  phase: 1 | 2 | 3;
  title: string;
  communicativeGoal: string;
  exitChallenge: string;
  rubricChecklist: string[];
}

const RAW_OBJECTIVES: SeedObjectiveInput[] = [
  // INGLÉS — Sprint B1 -> B1+/B2 (M0 a M5)
  {
    id: 'en-m0-diagnostic',
    lang: 'en',
    moduleId: 'en-m0',
    moduleOrder: 0,
    phase: 1,
    title: 'Calibración inicial y activación oral',
    communicativeGoal: 'Detectar lagunas activas en tiempos pasados, collocations y comprensión de habla enlazada.',
    exitChallenge: 'Completar el diagnóstico de 4 preguntas y las 6 frases activas autocorregibles con al menos 4/6 correctas.',
    rubricChecklist: [
      'Completé el test diagnóstico de 4 pruebas revisando cada explicación.',
      'Resolví al menos 4 de las 6 frases activas sin traducir palabra por palabra.',
      'Hice mi primera sesión 3-2-1 de 6 minutos sin detenerme.'
    ]
  },
  {
    id: 'en-m1-connected-speech',
    lang: 'en',
    moduleId: 'en-m1',
    moduleOrder: 1,
    phase: 1,
    title: 'Entender y enlazar el habla real (Connected Speech)',
    communicativeGoal: 'Reconocer reducciones frecuentes (gonna, wanna, shoulda, didja) y enlazar palabras sin cortes robóticos.',
    exitChallenge: 'Grabar 3 frases del módulo M1 en el Laboratorio Vocal imitando el ritmo y las reducciones del audio modelo.',
    rubricChecklist: [
      'Reconozco de oído "going to / want to / should have" a velocidad 1.0x.',
      'Enlacé consonante + vocal sin pausas artificiales en mis grabaciones.',
      'Comparé A/B mis 3 tomas en el Laboratorio Vocal.'
    ]
  },
  {
    id: 'en-m2-everyday-fluency',
    lang: 'en',
    moduleId: 'en-m2',
    moduleOrder: 2,
    phase: 1,
    title: 'Sostener descripciones cotidianas sin bloquearse',
    communicativeGoal: 'Explicar rutinas, planes y decisiones laborales con collocations naturales.',
    exitChallenge: 'Realizar una sesión 3-2-1 explicando tu semana laboral/personal usando al menos 3 collocations de M3.',
    rubricChecklist: [
      'Evité traducciones literales como "do a decision" o "lend attention".',
      'Usé conectores de transición (actually, on the other hand, as a result).',
      'Completé la ronda final de 1 minuto con mayor fluidez que la de 3 minutos.'
    ]
  },
  {
    id: 'en-m3-past-contrast',
    lang: 'en',
    moduleId: 'en-m3',
    moduleOrder: 3,
    phase: 1,
    title: 'Contrastar experiencias pasadas sin fecha frente a eventos cerrados',
    communicativeGoal: 'Relatar un viaje reciente diferenciando acciones terminadas (Past Simple) de experiencias acumuladas (Present Perfect).',
    exitChallenge: 'Grabar un monólogo 3-2-1 contando un viaje pasado y 2 cosas que nunca habías probado antes.',
    rubricChecklist: [
      'Usé Past Simple al mencionar fechas o momentos cerrados (yesterday, last summer).',
      'Usé Present Perfect para experiencias sin fecha exacta (I’ve never tried...).',
      'Mantuve el ritmo sin pausas superiores a 3 segundos en la ronda de 1 minuto.'
    ]
  },
  {
    id: 'en-m4-phrasal-verbs',
    lang: 'en',
    moduleId: 'en-m4',
    moduleOrder: 4,
    phase: 2,
    title: 'Usar phrasal verbs de alta frecuencia en contexto',
    communicativeGoal: 'Resolver imprevistos cotidianos y laborales usando put off, figure out, run out of, run into y turn out.',
    exitChallenge: 'Improvisar una historia de 2 minutos sobre un día con imprevistos integrando al menos 4 phrasal verbs.',
    rubricChecklist: [
      'Integré al menos 4 phrasal verbs con su partícula correcta.',
      'No recurrí a sinónimos latinos rebuscados cuando existía un phrasal verb natural.',
      'Repasé todas las tarjetas de M4 con valoración "Bien" o "Fácil".'
    ]
  },
  {
    id: 'en-m5-b1plus-maintenance',
    lang: 'en',
    moduleId: 'en-m5',
    moduleOrder: 5,
    phase: 2,
    title: 'Consolidación B1+/B2 y transición a Mantenimiento',
    communicativeGoal: 'Argumentar una opinión matizada con pros, contras y ejemplos reales durante 3 minutos seguidos.',
    exitChallenge: 'Completar un Reto 3-2-1 sobre un tema abstracto (trabajo remoto o cambio de ciudad) y pasar el carril a mantenimiento ligero.',
    rubricChecklist: [
      'Expresé una postura clara con 2 argumentos y 1 matiz o contraejemplo.',
      'Autocorregí mis propios fallos sin perder el hilo de la frase.',
      'Acumulé al menos 7 días de racha con bloques de Inglés completados.'
    ]
  },

  // ITALIANO — Carril Principal A0 -> B1 (M0 a M5). Completar M0..M5 desbloquea Francés!
  {
    id: 'it-m0-phonetics-survival',
    lang: 'it',
    moduleId: 'it-m0',
    moduleOrder: 0,
    phase: 1,
    title: 'Fonética limpia y supervivencia sin itañol',
    communicativeGoal: 'Pronunciar correctamente dobles consonantes, ce/ci/che/chi, gl/gn/sc y pedir en bares/transporte con cortesía.',
    exitChallenge: 'Leer y grabar 5 frases de M0 en el Laboratorio Vocal marcando las consonantes dobles y sin pronunciar la "z" española.',
    rubricChecklist: [
      'Practiqué todos los bloques de la Guía Fonética clicable con audio.',
      'Distingo claramente en voz alta pares como "casa/cassa" y "cena/chiesa".',
      'Pido un café y un billete usando "Vorrei..." y "Prendere" sin calcos del español.'
    ]
  },
  {
    id: 'it-m1-routine-antitanol',
    lang: 'it',
    moduleId: 'it-m1',
    moduleOrder: 1,
    phase: 1,
    title: 'Rutina diaria con Escudo Anti-Itañol',
    communicativeGoal: 'Describir tu día a día evitando los falsos amigos críticos (uscire/salire, guardare, ufficio, palestra, burro).',
    exitChallenge: 'Grabar 60 segundos contando tu rutina desde que te levantas hasta la cena usando al menos 5 verbos de M1.',
    rubricChecklist: [
      'Usé "fare colazione", "uscire" y "restare" sin inventar verbos en itañol.',
      'Apliqué los posesivos familiares sin artículo ("mia sorella", "mio fratello").',
      'Superé sin errores las tarjetas de falsos amigos de M1 en FSRS.'
    ]
  },
  {
    id: 'it-m2-past-passato',
    lang: 'it',
    moduleId: 'it-m2',
    moduleOrder: 2,
    phase: 1,
    title: 'Contar el pasado con Passato Prossimo (Essere vs. Avere)',
    communicativeGoal: 'Relatar qué hiciste ayer o el fin de semana eligiendo bien el auxiliar (essere con movimiento/reflexivos).',
    exitChallenge: 'Contar tu último fin de semana en 90 segundos combinando al menos 3 verbos con "essere" y 3 con "avere".',
    rubricChecklist: [
      'Usé "sono andato/a", "siamo usciti" con concordancia de género y número.',
      'Usé "ho fatto / ho preso / ho visto" correctamente con "avere".',
      'Mantuve el ritmo sin pausas largas pensando en el auxiliar.'
    ]
  },
  {
    id: 'it-m3-descriptions-imperfetto',
    lang: 'it',
    moduleId: 'it-m3',
    moduleOrder: 3,
    phase: 2,
    title: 'Describir contextos pasados y hábitos (Imperfetto)',
    communicativeGoal: 'Combinar Imperfetto (escenario/hábito) y Passato Prossimo (acción puntual) para contar anécdotas.',
    exitChallenge: 'Narrar una anécdota de viaje o de infancia en 2 minutos contrastando contexto y evento principal.',
    rubricChecklist: [
      'Describí el lugar, clima o estado de ánimo en Imperfetto (era, faceva, stavo).',
      'Introduje el hecho principal en Passato Prossimo.',
      'Evité mezclar terminaciones del español (-aba) con el italiano (-avo/-evo).'
    ]
  },
  {
    id: 'it-m4-opinions-connectors',
    lang: 'it',
    moduleId: 'it-m4',
    moduleOrder: 4,
    phase: 2,
    title: 'Dar opiniones y resolver gestiones cotidianas',
    communicativeGoal: 'Argumentar preferencias, hacer comparaciones y resolver incidencias (hotel, tienda, cita médica).',
    exitChallenge: 'Simular en voz alta una reclamación educada o reserva compleja usando condicional de cortesía y conectores (però, quindi, infatti).',
    rubricChecklist: [
      'Usé al menos 4 conectores italianos naturales (quindi, però, infatti, comunque).',
      'Expresé cortesía con condicional (vorrei, potrebbe, sarebbe possibile).',
      'Me hice entender con frases completas sin recurrir a palabras en español.'
    ]
  },
  {
    id: 'it-m5-b1-certification',
    lang: 'it',
    moduleId: 'it-m5',
    moduleOrder: 5,
    phase: 2,
    title: 'Puerta B1 de Italiano (Llave para Fase 3: Francés)',
    communicativeGoal: 'Sostener una exposición fluida de 3 minutos en italiano sobre un tema personal o de actualidad sin interferencia del español.',
    exitChallenge: 'Completar un reto 3-2-1 íntegramente en italiano (presente, pasado y planes futuros) validando la rúbrica B1.',
    rubricChecklist: [
      'Hablé en la ronda de 1 minuto de forma continua y comprensible.',
      'Combiné presente, passato prossimo/imperfetto y futuro o planes sin mezclar español.',
      'No cometí falsos amigos básicos de la tabla Anti-Itañol durante la grabación.'
    ]
  },

  // FRANCÉS — Fase 3 Congelada (M0 a M5)
  {
    id: 'fr-m0-reactivation-gate',
    lang: 'fr',
    moduleId: 'fr-m0',
    moduleOrder: 0,
    phase: 3,
    title: 'Diagnóstico de reactivación y Escudo IT/FR',
    communicativeGoal: 'Reactivar tu base pasiva de francés separando conscientemente el léxico y fonética del italiano.',
    exitChallenge: 'Completar el diagnóstico rápido de francés y revisar la tabla de interferencia IT/FR.',
    rubricChecklist: [
      'Completé el diagnóstico de 4 pruebas de francés.',
      'Identifico las trampas IT/FR más peligrosas (fermer/fermare, magasin/magazzino, sortir/salire).',
      'Escuché y repetí las 10 primeras frases de M0.'
    ]
  },
  {
    id: 'fr-m1-everyday-rebuild',
    lang: 'fr',
    moduleId: 'fr-m1',
    moduleOrder: 1,
    phase: 3,
    title: 'Reconstrucción cotidiana (partitivos, negación y "on")',
    communicativeGoal: 'Desenvolverse en compras, cafetería y horarios usando partitivos y la negación natural.',
    exitChallenge: 'Grabar un diálogo breve de compras y planes de fin de semana en francés sin deslizar palabras italianas.',
    rubricChecklist: [
      'Usé correctamente los partitivos (du, de la, des).',
      'Apliqué negaciones sin duplicar "pas" (ne... rien / ne... jamais).',
      'Mantuve las vocales nasales y consonantes finales mudas.'
    ]
  },
  {
    id: 'fr-m2-passe-compose',
    lang: 'fr',
    moduleId: 'fr-m2',
    moduleOrder: 2,
    phase: 3,
    title: 'Relato en pasado (Passé Composé limpio)',
    communicativeGoal: 'Contar eventos pasados distinguiendo avoir y être sin contaminar la conjugación con el italiano.',
    exitChallenge: 'Contar tu último fin de semana en 60 segundos usando al menos 5 verbos en passé composé.',
    rubricChecklist: [
      'Usé "être" con verbos de movimiento (je suis allé, je suis sorti).',
      'Evité calcos italianos como "sono andato" o "ho dimenticato".',
      'Repasé las 15 tarjetas semilla de Francés en SRS.'
    ]
  },
  {
    id: 'fr-m3-oral-comprehension',
    lang: 'fr',
    moduleId: 'fr-m3',
    moduleOrder: 3,
    phase: 3,
    title: 'Oído y liaisons en francés real',
    communicativeGoal: 'Reconocer liaisons obligatorias y reducciones orales frecuentes (chuis, y a, t’as).',
    exitChallenge: 'Hacer shadowing de 5 frases a 1.0x respetando las liaisons y la cadencia francesa.',
    rubricChecklist: [
      'Apliqué liaisons básicas (les amis, vous avez, on a).',
      'Comparé A/B mis grabaciones en el Laboratorio Vocal.',
      'Comprendo las frases de M0 y M1 sin leer el texto.'
    ]
  },
  {
    id: 'fr-m4-conversation-bridge',
    lang: 'fr',
    moduleId: 'fr-m4',
    moduleOrder: 4,
    phase: 3,
    title: 'Puente conversacional A2+ -> B1',
    communicativeGoal: 'Expresar gustos, planes y opiniones breves en francés con conectores naturales (donc, alors, en fait).',
    exitChallenge: 'Completar una ronda 3-2-1 sobre un tema cotidiano enteramente en francés.',
    rubricChecklist: [
      'Usé "en fait", "donc" y "du coup" con naturalidad.',
      'No mezclé conectores italianos ("quindi", "però") durante el monólogo.',
      'Completé la ronda de 1 minuto sin cambiar de idioma.'
    ]
  },
  {
    id: 'fr-m5-trilingual-balance',
    lang: 'fr',
    moduleId: 'fr-m5',
    moduleOrder: 5,
    phase: 3,
    title: 'Equilibrio Trilingüe estable (EN + IT + FR)',
    communicativeGoal: 'Alternar los tres idiomas en bloques separados sin contaminación cruzada.',
    exitChallenge: 'Grabar una presentación de 1 minuto sobre el mismo tema en Inglés, Italiano y Francés en bloques distintos.',
    rubricChecklist: [
      'Cada idioma sonó con su propia fonética y estructura.',
      'Mantuve al menos 3 semanas de rotación estable sin fatiga.',
      'El sistema PoliOS funciona como rutina sostenible a largo plazo.'
    ]
  }
];

export function buildSeedObjectives(now: Date = new Date()): Objective[] {
  const nowIso = now.toISOString();
  return RAW_OBJECTIVES.map((item) => ({
    ...item,
    checkedRubric: item.rubricChecklist.map(() => false),
    status: 'pending',
    updatedAt: nowIso
  }));
}
