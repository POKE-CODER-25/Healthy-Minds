import { Timestamp } from 'firebase/firestore';

const SIX_MONTHS_IN_DAYS = 183;

export function getDaysSinceCreated(createdAt?: Timestamp) {
  if (!createdAt) {
    return 0;
  }

  const created = createdAt.toDate().getTime();
  const now = Date.now();
  return Math.max(0, Math.floor((now - created) / (1000 * 60 * 60 * 24)));
}

export function getBodybuildingUnlockStatus(createdAt?: Timestamp, streak = 0) {
  const daysSinceCreated = getDaysSinceCreated(createdAt);
  const monthsRemaining = Math.max(0, Math.ceil((SIX_MONTHS_IN_DAYS - daysSinceCreated) / 30));

  return {
    unlocked: daysSinceCreated >= SIX_MONTHS_IN_DAYS && streak >= 180,
    daysSinceCreated,
    monthsRemaining,
    requiredDays: SIX_MONTHS_IN_DAYS,
    requiredStreak: 180,
  };
}
