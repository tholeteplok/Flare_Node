import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface RateLimitData {
  registeredAt: any;
  guildsCreated: number;
  questsCreatedToday: number;
  questsResetDate: string;
}

const RATE_LIMIT_DOC = 'guildsRateLimits';
const NEW_USER_DAYS = 7;
const MAX_GUILDS_NEW = 1;
const MAX_QUESTS_PER_DAY_NEW = 3;

function isNewUser(registeredAt: any): boolean {
  if (!registeredAt) return false;
  const created = registeredAt.toDate ? registeredAt.toDate() : new Date(registeredAt);
  const now = new Date();
  const diffMs = now.getTime() - created.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return diffDays < NEW_USER_DAYS;
}

function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

export function useRateLimit(userId: string | null) {
  const [rateLimitData, setRateLimitData] = useState<RateLimitData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setRateLimitData(null);
      setLoading(false);
      return;
    }

    const fetchRateLimit = async () => {
      try {
        const docRef = doc(db, RATE_LIMIT_DOC, userId);
        const snapshot = await getDoc(docRef);

        if (snapshot.exists()) {
          setRateLimitData(snapshot.data() as RateLimitData);
        } else {
          const defaultData: RateLimitData = {
            registeredAt: serverTimestamp(),
            guildsCreated: 0,
            questsCreatedToday: 0,
            questsResetDate: getTodayString(),
          };
          await setDoc(docRef, defaultData);
          setRateLimitData(defaultData);
        }
      } catch (err) {
        console.warn('Failed to fetch rate limit data:', err);
        setRateLimitData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchRateLimit();
  }, [userId]);

  const canCreateGuild = useCallback((): boolean => {
    if (!userId || !rateLimitData) return false;
    if (!isNewUser(rateLimitData.registeredAt)) return true;
    return rateLimitData.guildsCreated < MAX_GUILDS_NEW;
  }, [userId, rateLimitData]);

  const canCreateQuest = useCallback((): boolean => {
    if (!userId || !rateLimitData) return false;
    if (!isNewUser(rateLimitData.registeredAt)) return true;
    const today = getTodayString();
    const questsToday =
      rateLimitData.questsResetDate === today ? rateLimitData.questsCreatedToday : 0;
    return questsToday < MAX_QUESTS_PER_DAY_NEW;
  }, [userId, rateLimitData]);

  const getRemainingLimits = useCallback(() => {
    if (!userId || !rateLimitData) {
      return { guildsRemaining: 0, questsRemaining: 0 };
    }
    if (!isNewUser(rateLimitData.registeredAt)) {
      return { guildsRemaining: 999, questsRemaining: 999 };
    }
    const today = getTodayString();
    const questsToday =
      rateLimitData.questsResetDate === today ? rateLimitData.questsCreatedToday : 0;
    return {
      guildsRemaining: Math.max(0, MAX_GUILDS_NEW - rateLimitData.guildsCreated),
      questsRemaining: Math.max(0, MAX_QUESTS_PER_DAY_NEW - questsToday),
    };
  }, [userId, rateLimitData]);

  const updateRateLimit = useCallback(
    async (updates: Partial<RateLimitData>) => {
      if (!userId) return;
      try {
        const docRef = doc(db, RATE_LIMIT_DOC, userId);
        await setDoc(docRef, updates, { merge: true });
        setRateLimitData((prev) => (prev ? { ...prev, ...updates } : null));
      } catch (err) {
        console.warn('Failed to update rate limit:', err);
      }
    },
    [userId]
  );

  const recordGuildCreation = useCallback(async () => {
    if (!rateLimitData) return;
    await updateRateLimit({ guildsCreated: rateLimitData.guildsCreated + 1 });
  }, [rateLimitData, updateRateLimit]);

  const recordQuestCreation = useCallback(async () => {
    if (!rateLimitData) return;
    const today = getTodayString();
    const updates: Partial<RateLimitData> = {};
    if (rateLimitData.questsResetDate !== today) {
      updates.questsCreatedToday = 1;
      updates.questsResetDate = today;
    } else {
      updates.questsCreatedToday = rateLimitData.questsCreatedToday + 1;
    }
    await updateRateLimit(updates);
  }, [rateLimitData, updateRateLimit]);

  return {
    loading,
    canCreateGuild,
    canCreateQuest,
    getRemainingLimits,
    recordGuildCreation,
    recordQuestCreation,
  };
}
