// FLARE Node - Guild Management Hook
// Sprint 1: Auth, Onboarding & Guild System

import { useState, useEffect } from 'react';
import {
  collection,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  getDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/errors';

// Generate a 6-character unique invite code
function generateInviteCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export interface Guild {
  id: string;
  name: string;
  subject: string;
  inviteCode: string;
  masterId: string;
  memberIds: string[];
  createdAt: any;
  isActive: boolean;
}

export function useGuilds(userId: string | null, userRole: string | null) {
  const [guilds, setGuilds] = useState<Guild[]>([]);
  const [myGuild, setMyGuild] = useState<Guild | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch guilds where user is a member
  useEffect(() => {
    if (!userId) {
      setGuilds([]);
      setMyGuild(null);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'guilds'),
      where('memberIds', 'array-contains', userId),
      where('isActive', '==', true)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const guildList = snapshot.docs.map(
          (doc) =>
            ({
              id: doc.id,
              ...doc.data(),
            }) as Guild
        );
        setGuilds(guildList);
        setMyGuild(guildList[0] || null);
        setLoading(false);
      },
      (err) => {
        console.warn('Guilds fetch failed:', err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [userId]);

  // Create a new guild (Guild Master only)
  const createGuild = async (name: string, subject: string): Promise<Guild | null> => {
    if (!userId || userRole !== 'guide') {
      console.error('Only guides can create guilds');
      return null;
    }

    try {
      const inviteCode = generateInviteCode();
      const guildData = {
        name,
        subject,
        inviteCode,
        masterId: userId,
        memberIds: [userId],
        createdAt: serverTimestamp(),
        isActive: true,
      };

      const docRef = await addDoc(collection(db, 'guilds'), guildData);
      return { id: docRef.id, ...guildData } as Guild;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'guilds');
      return null;
    }
  };

  // Join a guild using invite code
  const joinGuild = async (
    inviteCode: string
  ): Promise<{ success: boolean; message: string; guild?: Guild }> => {
    if (!userId) {
      return { success: false, message: 'You must be logged in to join a guild' };
    }

    try {
      // Find guild by invite code (case-insensitive)
      const q = query(
        collection(db, 'guilds'),
        where('inviteCode', '==', inviteCode.toUpperCase()),
        where('isActive', '==', true)
      );

      const snapshot = await new Promise<any>((resolve) => {
        const unsub = onSnapshot(q, (snap) => {
          unsub();
          resolve(snap);
        });
      });

      if (snapshot.empty) {
        return { success: false, message: 'Invalid invite code' };
      }

      const guildDoc = snapshot.docs[0];
      const guildData = guildDoc.data() as Guild;

      // Check if already a member
      if (guildData.memberIds.includes(userId)) {
        return {
          success: false,
          message: 'You are already a member of this guild',
          guild: guildData,
        };
      }

      // Check max members (30 per spec)
      if (guildData.memberIds.length >= 30) {
        return { success: false, message: 'This guild is full (max 30 members)' };
      }

      // Add user to guild
      await updateDoc(doc(db, 'guilds', guildDoc.id), {
        memberIds: [...guildData.memberIds, userId],
      });

      return {
        success: true,
        message: `Successfully joined ${guildData.name}!`,
        guild: {
          id: guildDoc.id,
          name: guildData.name,
          subject: guildData.subject,
          inviteCode: guildData.inviteCode,
          masterId: guildData.masterId,
          memberIds: [...guildData.memberIds, userId],
          createdAt: guildData.createdAt,
          isActive: guildData.isActive,
        },
      };
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'guilds');
      return { success: false, message: 'Failed to join guild' };
    }
  };

  // Leave a guild
  const leaveGuild = async (guildId: string): Promise<boolean> => {
    if (!userId || !myGuild) return false;

    try {
      const newMemberIds = myGuild.memberIds.filter((id) => id !== userId);
      await updateDoc(doc(db, 'guilds', guildId), {
        memberIds: newMemberIds,
      });
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `guilds/${guildId}`);
      return false;
    }
  };

  return {
    guilds,
    myGuild,
    loading,
    createGuild,
    joinGuild,
    leaveGuild,
  };
}
