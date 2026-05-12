// FLARE Node - Hive Chat Hook
// Sprint 0: Updated imports to use new module structure

import { useState, useEffect } from 'react';
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { User as FirebaseUser } from 'firebase/auth';
import { db } from '@/lib/firebase';
import type { HiveMessage } from '@/app/types';

export function useHiveChat(
  user: FirebaseUser | null,
  playSound?: (url: string) => void,
  SFX_MESSAGE?: string
) {
  const [messages, setMessages] = useState<HiveMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'squads', 'global', 'hive'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(
        snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as HiveMessage).reverse()
      );
    });
    return () => unsubscribe();
  }, [user]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    try {
      await addDoc(collection(db, 'squads', 'global', 'hive'), {
        text: newMessage,
        userId: user.uid,
        userDisplayName: user.displayName,
        createdAt: serverTimestamp(),
        userPhoto: user.photoURL,
      });
      if (playSound && SFX_MESSAGE) playSound(SFX_MESSAGE);
      setNewMessage('');
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  return { messages, newMessage, setNewMessage, handleSendMessage };
}
