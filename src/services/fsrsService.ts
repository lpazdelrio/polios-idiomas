import {
  createEmptyCard,
  fsrs,
  generatorParameters,
  Rating,
  State,
  type Card as TsFsrsCard,
  type Grade,
  type RecordLogItem
} from 'ts-fsrs';
import type { Card, FsrsStateRecord } from '../types/models';

const scheduler = fsrs(
  generatorParameters({
    enable_fuzz: false,
    enable_short_term: true
  })
);

export type ReviewRatingKey = 'again' | 'hard' | 'good' | 'easy';

export const RATING_MAP: Record<ReviewRatingKey, Grade> = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy
};

export function createInitialFsrsState(now: Date = new Date()): FsrsStateRecord {
  const empty = createEmptyCard(now);
  return toFsrsRecord(empty);
}

export function toTsFsrsCard(record: FsrsStateRecord): TsFsrsCard {
  return {
    due: new Date(record.due),
    stability: record.stability,
    difficulty: record.difficulty,
    elapsed_days: record.elapsed_days,
    scheduled_days: record.scheduled_days,
    reps: record.reps,
    lapses: record.lapses,
    state: record.state as State,
    last_review: record.last_review ? new Date(record.last_review) : undefined
  };
}

export function toFsrsRecord(card: TsFsrsCard): FsrsStateRecord {
  return {
    due: card.due.toISOString(),
    stability: card.stability,
    difficulty: card.difficulty,
    elapsed_days: card.elapsed_days,
    scheduled_days: card.scheduled_days,
    reps: card.reps,
    lapses: card.lapses,
    state: Number(card.state),
    last_review: card.last_review ? card.last_review.toISOString() : undefined
  };
}

export interface ReviewPreview {
  rating: ReviewRatingKey;
  labelEs: string;
  intervalLabel: string;
  nextState: FsrsStateRecord;
}

export function formatIntervalEs(now: Date, due: Date): string {
  const diffMs = Math.max(0, due.getTime() - now.getTime());
  const diffMin = Math.round(diffMs / 60000);
  if (diffMin < 1) return '< 1 min';
  if (diffMin < 60) return `${diffMin} min`;
  const diffHours = Math.round(diffMin / 60);
  if (diffHours < 24) return `${diffHours} h`;
  const diffDays = Math.round(diffHours / 24);
  if (diffDays === 1) return '1 día';
  if (diffDays < 30) return `${diffDays} días`;
  const diffMonths = Math.round(diffDays / 30);
  if (diffMonths === 1) return '1 mes';
  if (diffMonths < 12) return `${diffMonths} meses`;
  const diffYears = (diffDays / 365).toFixed(1).replace(/\.0$/, '');
  return `${diffYears} a`;
}

export function previewCardReviews(card: Card, now: Date = new Date()): Record<ReviewRatingKey, ReviewPreview> {
  const tsCard = toTsFsrsCard(card.fsrs);
  const scheduling = scheduler.repeat(tsCard, now);

  const build = (key: ReviewRatingKey, labelEs: string): ReviewPreview => {
    const item: RecordLogItem = scheduling[RATING_MAP[key]];
    const nextState = toFsrsRecord(item.card);
    return {
      rating: key,
      labelEs,
      intervalLabel: formatIntervalEs(now, item.card.due),
      nextState
    };
  };

  return {
    again: build('again', 'Otra vez'),
    hard: build('hard', 'Difícil'),
    good: build('good', 'Bien'),
    easy: build('easy', 'Fácil')
  };
}

export function reviewCard(card: Card, ratingKey: ReviewRatingKey, now: Date = new Date()): Card {
  const previews = previewCardReviews(card, now);
  const chosen = previews[ratingKey];
  return {
    ...card,
    fsrs: chosen.nextState,
    updatedAt: now.toISOString()
  };
}

export function isCardDue(card: Card, now: Date = new Date()): boolean {
  return new Date(card.fsrs.due).getTime() <= now.getTime();
}
