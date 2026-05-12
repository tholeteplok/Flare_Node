// FLARE Node - User Stats Hook
// Sprint 0: Updated imports to use new module structure

import { useState, useEffect, useRef } from 'react';
import {
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  query,
  collection,
  collectionGroup,
  orderBy,
  limit,
} from 'firebase/firestore';
import { User as FirebaseUser } from 'firebase/auth';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/errors';
import type { UserStats, LeaderboardEntry, Purchase } from '@/app/types';

const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || '';

export function useUserStats(user: FirebaseUser | null, lang: 'en' | 'id') {
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [showEvolutionCelebration, setShowEvolutionCelebration] = useState(false);
  const [evolvedStage, setEvolvedStage] = useState<{
    id: string;
    label: string;
    emoji: string;
    minXP: number;
  } | null>(null);
  const statsUnsubscribeRef = useRef<(() => void) | null>(null);
  const prevStageRef = useRef<string | null>(null);

  const EVOLUTION_STAGES = [
    { id: 'egg', label: 'Ancient Egg', emoji: '🥚', minXP: 0 },
    { id: 'baby', label: 'Hatchling', emoji: '🐣', minXP: 500 },
    { id: 'teen', label: 'Drake', emoji: '🐲', minXP: 1500 },
    { id: 'adult', label: 'Guardian', emoji: '🐉', minXP: 3000 },
    { id: 'legendary', label: 'Flare Sovereign', emoji: '✨', minXP: 5000 },
  ];

  useEffect(() => {
    if (userStats?.currentPoints !== undefined) {
      const currentStage =
        [...EVOLUTION_STAGES].reverse().find((s) => userStats.currentPoints >= s.minXP) ||
        EVOLUTION_STAGES[0];

      if (prevStageRef.current && prevStageRef.current !== currentStage.id) {
        const prevIdx = EVOLUTION_STAGES.findIndex((s) => s.id === prevStageRef.current);
        const currIdx = EVOLUTION_STAGES.findIndex((s) => s.id === currentStage.id);

        if (currIdx > prevIdx) {
          setEvolvedStage(currentStage);
          setShowEvolutionCelebration(true);
          setTimeout(() => setShowEvolutionCelebration(false), 8000);
        }
      }
      prevStageRef.current = currentStage.id;
    }
  }, [userStats?.currentPoints]);

  useEffect(() => {
    const handleAuthChange = async () => {
      if (statsUnsubscribeRef.current) {
        statsUnsubscribeRef.current();
        statsUnsubscribeRef.current = null;
      }

      if (user) {
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userSnap = await getDoc(userDocRef);

          if (!userSnap.exists()) {
            const initialData = {
              userId: user.uid,
              displayName: user.displayName || 'Explorer',
              userEmail: user.email,
              language: lang,
              characterType: 'dragon',
              createdAt: new Date().toISOString(),
            };
            await setDoc(userDocRef, initialData);

            const statsRef = doc(db, 'users', user.uid, 'stats', 'current');
            const initialStats = {
              currentPoints: 0,
              currentRank: 'COAL',
              streakCount: 0,
              evolutionStage: 'egg',
              evolutionProgress: 0,
              goldCoins: 0,
              totalQuestsDone: 0,
              perfectScores: 0,
              updatedAt: new Date().toISOString(),
              userId: user.uid,
              displayName: user.displayName || 'Explorer',
              photoURL: user.photoURL,
              role: user.email === ADMIN_EMAIL ? 'guide' : 'student',
              hasCompletedOnboarding: false,
            };
            await setDoc(statsRef, initialStats);
            setUserStats(initialStats as UserStats);
          } else {
            const statsRef = doc(db, 'users', user.uid, 'stats', 'current');
            const dashboardSnap = await getDoc(statsRef);
            if (dashboardSnap.exists()) {
              const statsData = dashboardSnap.data() as UserStats;
              const today = new Date().toISOString().split('T')[0];
              const lastLogin = statsData.lastLoginDate;

              if (lastLogin !== today) {
                let newStreak = 1;
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const yesterdayStr = yesterday.toISOString().split('T')[0];

                if (lastLogin === yesterdayStr) {
                  newStreak = (statsData.streakCount || 0) + 1;
                }

                await setDoc(
                  statsRef,
                  {
                    streakCount: newStreak,
                    lastLoginDate: today,
                    updatedAt: new Date().toISOString(),
                  },
                  { merge: true }
                );
              }
            }

            statsUnsubscribeRef.current = onSnapshot(
              statsRef,
              (docSnap) => setUserStats(docSnap.data() as UserStats),
              (err) => {
                handleFirestoreError(err, OperationType.GET, `users/${user.uid}/stats/current`);
              }
            );
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
        }
      } else {
        setUserStats(null);
      }
    };

    handleAuthChange();

    return () => {
      if (statsUnsubscribeRef.current) {
        statsUnsubscribeRef.current();
      }
    };
  }, [user]);

  useEffect(() => {
    if (user) {
      const q = query(collection(db, 'users', user.uid, 'purchases'));
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          setPurchases(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Purchase));
        },
        (err) => {
          handleFirestoreError(err, OperationType.LIST, `users/${user.uid}/purchases`);
        }
      );
      return () => unsubscribe();
    }
  }, [user]);

  const fetchLeaderboard = () => {
    const q = query(collectionGroup(db, 'stats'), orderBy('currentPoints', 'desc'), limit(10));
    return onSnapshot(
      q,
      (snapshot) => {
        setLeaderboard(
          snapshot.docs.map((doc) => ({ id: doc.ref.path, ...doc.data() }) as LeaderboardEntry)
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, `collectionGroup(stats)`);
      }
    );
  };

  return {
    userStats,
    leaderboard,
    purchases,
    showEvolutionCelebration,
    evolvedStage,
    setShowEvolutionCelebration,
    fetchLeaderboard,
  };
}
