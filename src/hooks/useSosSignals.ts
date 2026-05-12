// FLARE Node - SOS Signals Hook
// Sprint 0: Updated imports to use new module structure

import { useState, useEffect } from 'react';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  updateDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/errors';
import type { SOSSignal } from '@/app/types';

export function useSosSignals(userRole: string | null) {
  const [sosSignals, setSosSignals] = useState<SOSSignal[]>([]);

  useEffect(() => {
    if (userRole === 'guide' || userRole === 'admin') {
      const q = query(collection(db, 'sosSignals'), orderBy('createdAt', 'desc'));

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          setSosSignals(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as SOSSignal));
        },
        (err) => {
          console.warn('SOS fetch failed:', err);
        }
      );

      return () => unsubscribe();
    }
  }, [userRole]);

  const resolveSos = async (sosId: string, resolvedBy: string) => {
    try {
      await updateDoc(doc(db, 'sosSignals', sosId), {
        status: 'resolved',
        resolvedAt: serverTimestamp(),
        resolvedBy: resolvedBy,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `sosSignals/${sosId}`);
    }
  };

  return { sosSignals, resolveSos };
}
