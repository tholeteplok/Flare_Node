// FLARE Node - Submissions Hook
// Sprint 0: Updated imports to use new module structure

import { useState, useEffect } from 'react';
import { collectionGroup, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { User as FirebaseUser } from 'firebase/auth';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/errors';
import type { Submission, SubmissionProgress } from '@/app/types';
import type { Timestamp } from 'firebase/firestore';

const getTimestampSeconds = (ts: Timestamp | undefined): number => ts?.seconds ?? 0;

export function useSubmissions(user: FirebaseUser | null, activeTab: string) {
  const [personalSubmissions, setPersonalSubmissions] = useState<Submission[]>([]);
  const [gradingSubmissions, setGradingSubmissions] = useState<Submission[]>([]);
  const [userHistory, setUserHistory] = useState<Submission[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, SubmissionProgress>>({});

  useEffect(() => {
    if (!user) return;

    const q = query(collectionGroup(db, 'submissions'), where('userId', '==', user.uid));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const history: Submission[] = [];
        const progress: Record<string, Submission> = {};

        snapshot.docs.forEach((doc) => {
          const data = doc.data() as Omit<Submission, 'id'>;
          const qId = doc.ref.parent.parent?.id;
          if (qId) {
            progress[qId] = { id: doc.id, ...data } as Submission;
            if (data.status === 'submitted' || data.status === 'graded') {
              history.push({
                id: doc.ref.path,
                ...data,
                questId: qId,
              } as Submission);
            }
          }
        });

        setPersonalSubmissions(Object.values(progress));
        setUserHistory(
          history.sort((a, b) => {
            const aTime =
              getTimestampSeconds((a as Submission).completedAt as Timestamp | undefined) ||
              getTimestampSeconds((a as Submission).submittedAt as Timestamp | undefined);
            const bTime =
              getTimestampSeconds((b as Submission).completedAt as Timestamp | undefined) ||
              getTimestampSeconds((b as Submission).submittedAt as Timestamp | undefined);
            return bTime - aTime;
          })
        );
        setProgressMap(progress as Record<string, Submission>);
      },
      (err) => {
        console.warn('Submissions fetch failed:', err);
      }
    );
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (user && activeTab === 'guide') {
      const q = query(collectionGroup(db, 'submissions'), orderBy('submittedAt', 'desc'));
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          setGradingSubmissions(
            snapshot.docs.map((doc) => ({ id: doc.ref.path, ...doc.data() }) as Submission)
          );
        },
        (err) => {
          handleFirestoreError(err, OperationType.LIST, 'collectionGroup(submissions)');
        }
      );
      return () => unsubscribe();
    } else {
      setGradingSubmissions([]);
    }
  }, [user, activeTab]);

  return {
    submissions: gradingSubmissions,
    personalSubmissions,
    userHistory,
    progressMap,
  };
}
