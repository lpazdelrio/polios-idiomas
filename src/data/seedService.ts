import {
  createDefaultSettings,
  db,
  isItalianB1Mastered,
  purgeExpiredShadowingTakes,
  type PoliOSDatabase
} from '../adapters/storageAdapter';
import { buildSeedEnglishCards } from './seedEnglish';
import { buildSeedItalianCards } from './seedItalian';
import { buildSeedFrenchCards } from './seedFrench';
import { buildSeedObjectives } from './seedObjectives';

/**
 * Inicializa la base local Dexie con el currículo semilla la primera vez (idempotente)
 * y purga grabaciones de shadowing mayores a 7 días.
 */
export async function ensureSeededDatabase(database: PoliOSDatabase = db): Promise<{
  seeded: boolean;
  purgedTakes: number;
}> {
  const [existingCards, existingObjectives, existingSettings] = await Promise.all([
    database.cards.count(),
    database.objectives.count(),
    database.settings.get('singleton')
  ]);

  let seeded = false;
  const now = new Date();

  if (!existingSettings) {
    await database.settings.put(createDefaultSettings(now));
    seeded = true;
  }

  if (existingCards === 0) {
    const allCards = [
      ...buildSeedEnglishCards(now),
      ...buildSeedItalianCards(now),
      ...buildSeedFrenchCards(now)
    ];
    await database.cards.bulkPut(allCards);
    seeded = true;
  }

  if (existingObjectives === 0) {
    const objectives = buildSeedObjectives(now);
    await database.objectives.bulkPut(objectives);
    seeded = true;
  } else if (existingSettings) {
    // Asegurar sincronía de bandera de desbloqueo de Francés
    const allObjectives = await database.objectives.toArray();
    const mastered = isItalianB1Mastered(allObjectives);
    if (existingSettings.frenchUnlockedByMastery !== mastered) {
      await database.settings.update('singleton', {
        frenchUnlockedByMastery: mastered,
        updatedAt: now.toISOString()
      });
    }
  }

  const purgedTakes = await purgeExpiredShadowingTakes(database, now);
  return { seeded, purgedTakes };
}
