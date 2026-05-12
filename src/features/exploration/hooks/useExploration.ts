// FLARE Node - Exploration Hook
// Sprint 5: Eksplorasi Dunia

import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

// Aliran (Subject streams) for World Exploration
export const ALIRAN = [
  { id: 'matematika', name: 'Matematika', nameEn: 'Mathematics', emoji: '📐' },
  { id: 'ipa', name: 'Ilmu Pengetahuan Alam', nameEn: 'Science', emoji: '🔬' },
  { id: 'ips', name: 'Ilmu Pengetahuan Sosial', nameEn: 'Social Studies', emoji: '🌍' },
  { id: 'bahasa', name: 'Bahasa Indonesia', nameEn: 'Indonesian Language', emoji: '📚' },
  { id: 'english', name: 'Bahasa Inggris', nameEn: 'English', emoji: '🔤' },
] as const;

export interface Region {
  id: string;
  name: string;
  aliranId: string;
  description: string;
  difficulty: 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
}

export interface Dungeon {
  id: string;
  name: string;
  regionId: string;
  description: string;
  questCount: number;
  xpTotal: number;
}

export interface WorldQuest {
  id: string;
  title: string;
  description: string;
  dungeonId: string;
  type: 'world';
  difficulty: 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
  xpReward: number;
  coinsReward: number;
  objectives: any[];
}

export function useExploration() {
  const [currentAliran, setCurrentAliran] = useState<string | null>(null);
  const [currentRegion, setCurrentRegion] = useState<string | null>(null);
  const [currentDungeon, setCurrentDungeon] = useState<string | null>(null);
  const [regions, setRegions] = useState<Region[]>([]);
  const [dungeons, setDungeons] = useState<Dungeon[]>([]);
  const [worldQuests, setWorldQuests] = useState<WorldQuest[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch regions when aliran changes
  useEffect(() => {
    if (!currentAliran) {
      setRegions([]);
      return;
    }

    setLoading(true);
    const q = query(
      collection(db, 'worldContent', currentAliran, 'regions'),
      orderBy('name', 'asc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setRegions(
          snapshot.docs.map(
            (doc) =>
              ({
                id: doc.id,
                ...doc.data(),
              }) as Region
          )
        );
        setLoading(false);
      },
      () => {
        // If no data yet, set empty
        setRegions([]);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentAliran]);

  // Fetch dungeons when region changes
  useEffect(() => {
    if (!currentAliran || !currentRegion) {
      setDungeons([]);
      return;
    }

    setLoading(true);
    const q = query(
      collection(db, 'worldContent', currentAliran, 'regions', currentRegion, 'dungeons'),
      orderBy('name', 'asc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setDungeons(
          snapshot.docs.map(
            (doc) =>
              ({
                id: doc.id,
                ...doc.data(),
              }) as Dungeon
          )
        );
        setLoading(false);
      },
      () => {
        setDungeons([]);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentAliran, currentRegion]);

  // Fetch world quests when dungeon changes
  useEffect(() => {
    if (!currentAliran || !currentRegion || !currentDungeon) {
      setWorldQuests([]);
      return;
    }

    setLoading(true);
    const q = query(
      collection(
        db,
        'worldContent',
        currentAliran,
        'regions',
        currentRegion,
        'dungeons',
        currentDungeon,
        'quests'
      ),
      where('type', '==', 'world'),
      orderBy('title', 'asc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setWorldQuests(
          snapshot.docs.map(
            (doc) =>
              ({
                id: doc.id,
                ...doc.data(),
              }) as WorldQuest
          )
        );
        setLoading(false);
      },
      () => {
        setWorldQuests([]);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentAliran, currentRegion, currentDungeon]);

  const navigateToAliran = (aliranId: string) => {
    setCurrentAliran(aliranId);
    setCurrentRegion(null);
    setCurrentDungeon(null);
  };

  const navigateToRegion = (regionId: string) => {
    setCurrentRegion(regionId);
    setCurrentDungeon(null);
  };

  const navigateToDungeon = (dungeonId: string) => {
    setCurrentDungeon(dungeonId);
  };

  const goBack = () => {
    if (currentDungeon) {
      setCurrentDungeon(null);
    } else if (currentRegion) {
      setCurrentRegion(null);
    } else if (currentAliran) {
      setCurrentAliran(null);
    }
  };

  return {
    currentAliran,
    currentRegion,
    currentDungeon,
    regions,
    dungeons,
    worldQuests,
    loading,
    navigateToAliran,
    navigateToRegion,
    navigateToDungeon,
    goBack,
    aliranList: ALIRAN,
  };
}
