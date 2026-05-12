// FLARE Node - Anti-Cheat Layer
// Sprint 6: Anti-Cheat & Security
// Sprint 0: Initial structure for soft limit XP

import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

// XP limits per difficulty (spec v3.0)
export const XP_LIMITS = {
  E: { max: 50, daily: 200 },
  D: { max: 100, daily: 400 },
  C: { max: 200, daily: 800 },
  B: { max: 350, daily: 1400 },
  A: { max: 500, daily: 2000 },
  S: { max: 750, daily: 3000 },
} as const;

// Rate limits for new Guild Masters (7 days restriction)
export const NEW_GM_LIMITS = {
  maxGuilds: 1,
  maxQuestsPerDay: 3,
  restrictionDays: 7,
};

// Soft limit for Exploration XP (50% after 3 quests)
export const EXPLORATION_SOFT_LIMIT = {
  fullXPThreshold: 3,
  reducedXPPercent: 50,
};

/**
 * Validate if XP earned is within acceptable range for difficulty
 */
export function validateXPEarned(xp: number, difficulty: keyof typeof XP_LIMITS): boolean {
  const limit = XP_LIMITS[difficulty];
  return xp <= limit.max;
}

/**
 * Check if a new Guild Master is within rate limits
 */
export async function checkGMRateLimits(userId: string): Promise<{
  canCreateGuild: boolean;
  canCreateQuest: boolean;
  remainingDays: number;
  questsCreatedToday: number;
}> {
  try {
    const rateLimitRef = doc(db, 'guildsRateLimits', userId);
    const rateLimitSnap = await getDoc(rateLimitRef);

    if (!rateLimitSnap.exists()) {
      return {
        canCreateGuild: true,
        canCreateQuest: true,
        remainingDays: 0,
        questsCreatedToday: 0,
      };
    }

    const data = rateLimitSnap.data();
    const registeredAt = data.registeredAt?.toDate() || new Date();
    const now = new Date();
    const daysSinceRegistration = Math.floor(
      (now.getTime() - registeredAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    const isNewGM = daysSinceRegistration < NEW_GM_LIMITS.restrictionDays;
    const remainingDays = Math.max(0, NEW_GM_LIMITS.restrictionDays - daysSinceRegistration);

    // Check daily quest limit for new GMs
    const today = now.toISOString().split('T')[0];
    const questsCreatedToday = data.questsDate === today ? data.questsCreatedToday : 0;

    return {
      canCreateGuild: !isNewGM || data.guildsCreated < NEW_GM_LIMITS.maxGuilds,
      canCreateQuest: !isNewGM || questsCreatedToday < NEW_GM_LIMITS.maxQuestsPerDay,
      remainingDays,
      questsCreatedToday,
    };
  } catch (err) {
    console.error('Error checking GM rate limits:', err);
    return {
      canCreateGuild: true,
      canCreateQuest: true,
      remainingDays: 0,
      questsCreatedToday: 0,
    };
  }
}

/**
 * Record a new Guild Master registration
 */
export async function registerGM(userId: string): Promise<void> {
  const rateLimitRef = doc(db, 'guildsRateLimits', userId);
  await setDoc(
    rateLimitRef,
    {
      registeredAt: serverTimestamp(),
      guildsCreated: 0,
      questsCreatedToday: 0,
      questsDate: new Date().toISOString().split('T')[0],
    },
    { merge: true }
  );
}

/**
 * Increment guild count for a GM
 */
export async function incrementGMGuildCount(userId: string): Promise<void> {
  const rateLimitRef = doc(db, 'guildsRateLimits', userId);
  const rateLimitSnap = await getDoc(rateLimitRef);

  if (rateLimitSnap.exists()) {
    const data = rateLimitSnap.data();
    await setDoc(
      rateLimitRef,
      {
        guildsCreated: (data.guildsCreated || 0) + 1,
      },
      { merge: true }
    );
  }
}

/**
 * Increment quest count for a GM (daily)
 */
export async function incrementGMQuestCount(userId: string): Promise<void> {
  const rateLimitRef = doc(db, 'guildsRateLimits', userId);
  const rateLimitSnap = await getDoc(rateLimitRef);
  const today = new Date().toISOString().split('T')[0];

  if (rateLimitSnap.exists()) {
    const data = rateLimitSnap.data();
    const isNewDay = data.questsDate !== today;

    await setDoc(
      rateLimitRef,
      {
        questsCreatedToday: isNewDay ? 1 : (data.questsCreatedToday || 0) + 1,
        questsDate: today,
      },
      { merge: true }
    );
  }
}

/**
 * Calculate exploration XP with soft limit
 */
export function calculateExplorationXP(
  baseXP: number,
  questsCompletedToday: number
): { xp: number; isReduced: boolean } {
  if (questsCompletedToday < EXPLORATION_SOFT_LIMIT.fullXPThreshold) {
    return { xp: baseXP, isReduced: false };
  }

  return {
    xp: Math.floor((baseXP * EXPLORATION_SOFT_LIMIT.reducedXPPercent) / 100),
    isReduced: true,
  };
}
