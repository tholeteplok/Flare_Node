// FLARE Node - Guild XP Hook
// Sprint 4: Dual XP System

import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export function useGuildXP(userId: string | null) {
  const [guildXP, setGuildXP] = useState(0);
  const [guildRank, setGuildRank] = useState('novice');

  useEffect(() => {
    if (!userId) return;

    const statsRef = doc(db, 'users', userId, 'stats', 'current');
    const unsubscribe = onSnapshot(statsRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setGuildXP(data.guildXP || 0);
        setGuildRank(data.guildRank || 'novice');
      }
    });

    return () => unsubscribe();
  }, [userId]);

  return { guildXP, guildRank };
}
