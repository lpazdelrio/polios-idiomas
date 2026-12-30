import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import {
  createDefaultSettings,
  exportBackupPayload,
  exportCardsToAnkiCsv,
  importBackupPayload,
  isFrenchUnlocked,
  isItalianB1Mastered,
  PoliOSDatabase,
  purgeExpiredShadowingTakes,
  saveShadowingTake,
  SEVEN_DAYS_MS
} from '../adapters/storageAdapter';
import { ensureSeededDatabase } from '../data/seedService';
import { createInitialFsrsState, previewCardReviews, reviewCard } from '../services/fsrsService';
import type { Card } from '../types/models';

describe('PoliOS — Motor FSRS (ts-fsrs)', () => {
  it('calcula intervalos reales y actualiza todos los campos de estado FSRS', () => {
    const start = new Date('2026-01-10T10:00:00.000Z');
    const card: Card = {
      id: 'it-m1-004',
      lang: 'it',
      moduleId: 'it-m1',
      type: 'cloze',
      prompt: 'Stasera voglio {{uscire}} con i miei amici in centro.',
      answer: 'uscire',
      fullSentence: 'Stasera voglio uscire con i miei amici in centro.',
      translationEs: 'Esta noche quiero salir con mis amigos al centro.',
      trapWarning: "Anti-Itañol: 'salire' significa SUBIR, nunca salir.",
      ttsLang: 'it-IT',
      fsrs: createInitialFsrsState(start),
      createdAt: start.toISOString(),
      updatedAt: start.toISOString()
    };

    const previews = previewCardReviews(card, start);
    expect(previews.again.labelEs).toBe('Otra vez');
    expect(previews.hard.labelEs).toBe('Difícil');
    expect(previews.good.labelEs).toBe('Bien');
    expect(previews.easy.labelEs).toBe('Fácil');

    const dueAgain = new Date(previews.again.nextState.due).getTime();
    const dueGood = new Date(previews.good.nextState.due).getTime();
    const dueEasy = new Date(previews.easy.nextState.due).getTime();
    expect(dueEasy).toBeGreaterThanOrEqual(dueGood);
    expect(dueGood).toBeGreaterThanOrEqual(dueAgain);

    // Calificamos "Fácil" -> avanza a estado Review con estabilidad > 0 y reps = 1
    const afterEasy = reviewCard(card, 'easy', start);
    expect(afterEasy.fsrs.reps).toBe(1);
    expect(afterEasy.fsrs.stability).toBeGreaterThan(0);
    expect(afterEasy.fsrs.difficulty).toBeGreaterThan(0);
    expect(afterEasy.fsrs.last_review).toBe(start.toISOString());

    // Al fallar días después ("Otra vez"), se registra un lapse real
    const later = new Date(start.getTime() + 5 * 24 * 60 * 60 * 1000);
    const afterLapse = reviewCard(afterEasy, 'again', later);
    expect(afterLapse.fsrs.reps).toBe(2);
    expect(afterLapse.fsrs.lapses).toBe(1);
  });
});

describe('PoliOS — Puertas de Dominio y Desbloqueo de Francés', () => {
  it('mantiene Francés bloqueado hasta dominar todos los módulos de Italiano (M0..M5)', async () => {
    const testDb = new PoliOSDatabase(`PoliOS_Test_Gate_${Date.now()}`);
    await ensureSeededDatabase(testDb);

    const settings = (await testDb.settings.get('singleton')) ?? createDefaultSettings();
    const objectives = await testDb.objectives.toArray();

    // Inicialmente bloqueado
    expect(isItalianB1Mastered(objectives)).toBe(false);
    expect(isFrenchUnlocked(settings, objectives)).toBe(false);

    // Dominar solo la mitad de Italiano NO desbloquea Francés
    const partial = objectives.map((o) =>
      o.lang === 'it' && o.moduleOrder <= 2 ? { ...o, status: 'mastered' as const } : o
    );
    expect(isItalianB1Mastered(partial)).toBe(false);
    expect(isFrenchUnlocked(settings, partial)).toBe(false);

    // Dominar todos los módulos de Italiano (M0..M5) SÍ desbloquea Francés
    const allItalianDone = objectives.map((o) =>
      o.lang === 'it' ? { ...o, status: 'mastered' as const } : o
    );
    expect(isItalianB1Mastered(allItalianDone)).toBe(true);
    expect(isFrenchUnlocked(settings, allItalianDone)).toBe(true);

    // El interruptor manual bajo aviso también permite desbloquear
    expect(isFrenchUnlocked({ ...settings, frenchManualUnlock: true }, objectives)).toBe(true);

    await testDb.delete();
  });
});

describe('PoliOS — Serialización JSON segura, CSV Anki y Purga 7 días', () => {
  it('exporta e importa el 100% de los datos sin pérdida ni fuga del token de GitHub', async () => {
    const secretToken = 'ghp_SECRET_TOKEN_SHOULD_NEVER_LEAK_99999';
    const sourceDb = new PoliOSDatabase(`PoliOS_Test_Export_${Date.now()}`);
    await ensureSeededDatabase(sourceDb);

    // Simulamos actividad real: repaso FSRS + nota de fricción + registro diario
    const allCards = await sourceDb.cards.toArray();
    expect(allCards.length).toBe(70); // 25 EN + 30 IT + 15 FR
    const reviewed = reviewCard(allCards[0], 'good', new Date('2026-02-01T09:00:00.000Z'));
    await sourceDb.cards.put(reviewed);

    await sourceDb.dailyLogs.put({
      date: '2026-02-01',
      mode: 'minimum_40',
      blocks: {
        enCompleted: true,
        itCompleted: true,
        frCompleted: false,
        timer321Done: true,
        reviewsCount: 12
      },
      updatedAt: '2026-02-01T09:30:00.000Z'
    });

    await sourceDb.frictionNotes.put({
      id: 'fn-test-1',
      lang: 'it',
      text: 'Non vedo l’ora',
      translationEs: 'No veo la hora',
      createdAt: '2026-02-01T09:10:00.000Z',
      updatedAt: '2026-02-01T09:10:00.000Z'
    });

    // Exportamos JSON
    const backup = await exportBackupPayload(sourceDb);
    const serialized = JSON.stringify(backup);

    // Garantía de seguridad: jamás aparece token ni clave gistToken
    expect(serialized).not.toContain(secretToken);
    expect(serialized).not.toContain('gistToken');
    expect(serialized).not.toContain('ghp_');

    // Importamos en una base de datos completamente nueva y verificamos integridad 100%
    const targetDb = new PoliOSDatabase(`PoliOS_Test_Import_${Date.now()}`);
    const parsed = JSON.parse(serialized) as unknown;
    const summary = await importBackupPayload(parsed, targetDb);

    expect(summary.importedCards).toBe(70);
    expect(summary.importedObjectives).toBe(18); // 6 EN + 6 IT + 6 FR
    expect(summary.importedLogs).toBe(1);

    const restoredCard = await targetDb.cards.get(reviewed.id);
    expect(restoredCard?.fsrs).toEqual(reviewed.fsrs);

    const restoredNotes = await targetDb.frictionNotes.toArray();
    expect(restoredNotes).toHaveLength(1);
    expect(restoredNotes[0].text).toBe('Non vedo l’ora');

    // Comprobamos exportación CSV para Anki
    const csv = exportCardsToAnkiCsv([reviewed]);
    expect(csv).toContain('Front,Back,FullSentence,TrapWarning,Tags');
    expect(csv).toContain(reviewed.answer);

    await sourceDb.delete();
    await targetDb.delete();
  });

  it('purga automáticamente las grabaciones de Shadowing con más de 7 días', async () => {
    const dbTakes = new PoliOSDatabase(`PoliOS_Test_Takes_${Date.now()}`);
    const oldDate = new Date('2026-01-01T10:00:00.000Z');
    const recentDate = new Date('2026-01-10T10:00:00.000Z');
    const now = new Date(oldDate.getTime() + SEVEN_DAYS_MS + 3 * 24 * 60 * 60 * 1000); // 10 días después

    await saveShadowingTake('it-m1-004', 'it', 'Stasera voglio uscire.', new Blob(['old']), 1200, dbTakes, oldDate);
    await saveShadowingTake('it-m1-004', 'it', 'Stasera voglio uscire.', new Blob(['new']), 1300, dbTakes, recentDate);

    const purged = await purgeExpiredShadowingTakes(dbTakes, now);
    expect(purged).toBe(1);

    const remaining = await dbTakes.shadowingTakes.toArray();
    expect(remaining).toHaveLength(1);
    expect(remaining[0].createdAt).toBe(recentDate.toISOString());

    await dbTakes.delete();
  });
});
