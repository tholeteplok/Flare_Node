import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  addDoc,
  serverTimestamp,
  deleteDoc,
} from 'firebase/firestore';
import { User as FirebaseUser } from 'firebase/auth';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/errors';
import type { Classroom, ClassroomMember } from '@/app/types';

export function useClassrooms(user: FirebaseUser | null) {
  const [classes, setClasses] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'classes'), where('teacherId', '==', user.uid));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const classList = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Classroom);
        setClasses(classList);
        setLoading(false);
      },
      (err) => {
        console.error('Fetch classes failed:', err);
        handleFirestoreError(err, OperationType.LIST, 'classes');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const createClass = async (title: string, description: string) => {
    if (!user) return;
    try {
      const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      await addDoc(collection(db, 'classes'), {
        title,
        description,
        teacherId: user.uid,
        inviteCode,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'classes');
    }
  };

  const deleteClass = async (classId: string) => {
    try {
      await deleteDoc(doc(db, 'classes', classId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `classes/${classId}`);
    }
  };

  return {
    classes,
    loading,
    createClass,
    deleteClass,
  };
}

export function useClassMembers(classId: string | null) {
  const [members, setMembers] = useState<ClassroomMember[]>([]);

  useEffect(() => {
    if (!classId) {
      setMembers([]);
      return;
    }

    const q = query(collection(db, 'classes', classId, 'members'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const memberList = snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() }) as ClassroomMember
        );
        setMembers(memberList);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, `classes/${classId}/members`);
      }
    );

    return () => unsubscribe();
  }, [classId]);

  return { members };
}
