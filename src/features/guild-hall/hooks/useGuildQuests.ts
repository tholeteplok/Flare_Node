// FLARE Node - Guild Quests Hook
// Sprint 1: Auth, Onboarding & Guild System

import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/errors';

export function useGuildQuests(guildId: string | null) {
  const [quests, setQuests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!guildId) {
      setQuests([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'quests'),
      where('guildId', '==', guildId),
      where('type', '==', 'guild'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setQuests(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'quests');
      }
    );

    return () => unsubscribe();
  }, [guildId]);

  return { quests, loading };
}
