import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { RANKS_V3 } from '@/features/gamification/constants/ranks';

export interface ExplorationStats {
  explorationXP: number;
  explorationRank: string;
  explorationQuestsToday: number;
  explorationDate: string;
}

export function useExplorationXP() {
  const [explorationXP, setExplorationXP] = useState<number>(0);
  const [explorationRank, setExplorationRank] = useState<string>('Novice Adventurer');
  const [explorationQuestsToday, setExplorationQuestsToday] = useState<number>(0);
  const [explorationDate, setExplorationDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const getExplorationRank = (xp: number): string => {
    const rank = RANKS_V3.slice()
      .reverse()
      .find((r) => xp >= r.minXP);
    return rank ? rank.label : 'Novice Adventurer';
  };

  const checkDailyLimit = (): boolean => {
    const today = new Date().toISOString().split('T')[0];
    if (today !== explorationDate) {
      return false;
    }
    return explorationQuestsToday >= 10;
  };

  const resetDailyLimit = async (): Promise<void> => {
    const today = new Date().toISOString().split('T')[0];
    setExplorationDate(today);
    setExplorationQuestsToday(0);

    const userDocRef = doc(db, 'users', 'currentUserId');
    await setDoc(
      userDocRef,
      {
        explorationDate: today,
        explorationQuestsToday: 0,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  };

  const addExplorationXP = async (xp: number): Promise<void> => {
    const today = new Date().toISOString().split('T')[0];

    if (today !== explorationDate) {
      await resetDailyLimit();
    }

    if (checkDailyLimit()) {
      return;
    }

    const newXp = explorationXP + xp;
    const newQuestsToday = explorationQuestsToday + 1;

    setExplorationXP(newXp);
    setExplorationRank(getExplorationRank(newXp));
    setExplorationQuestsToday(newQuestsToday);

    const userDocRef = doc(db, 'users', 'currentUserId');
    await setDoc(
      userDocRef,
      {
        explorationXP: newXp,
        explorationRank: getExplorationRank(newXp),
        explorationQuestsToday: newQuestsToday,
        explorationDate: today,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  };

  useEffect(() => {
    const fetchExplorationData = async (): Promise<void> => {
      const userDocRef = doc(db, 'users', 'currentUserId');
      const docSnap = await getDoc(userDocRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.explorationXP !== undefined) {
          setExplorationXP(data.explorationXP);
          setExplorationRank(getExplorationRank(data.explorationXP));
        }
        if (data.explorationQuestsToday !== undefined) {
          setExplorationQuestsToday(data.explorationQuestsToday);
        }
        if (data.explorationDate !== undefined) {
          setExplorationDate(data.explorationDate);
        }
      }
    };

    fetchExplorationData();
  }, []);

  return {
    explorationXP,
    explorationRank,
    explorationQuestsToday,
    explorationDate,
    addExplorationXP,
    getExplorationRank,
    checkDailyLimit,
    resetDailyLimit,
  };
}
