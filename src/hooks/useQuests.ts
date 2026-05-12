// FLARE Node - Quests Hook
// Sprint 0: Updated imports to use new module structure

import { useState, useEffect } from 'react';
import {
  doc,
  setDoc,
  addDoc,
  serverTimestamp,
  collection,
  query,
  orderBy,
  onSnapshot,
} from 'firebase/firestore';
import { User as FirebaseUser } from 'firebase/auth';
import { GoogleGenAI } from '@google/genai';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/errors';
import type { Quest, ForgeState } from '@/app/types';

export function useQuests(
  user: FirebaseUser | null,
  lang: 'en' | 'id',
  t: Record<string, unknown>,
  playSound: (url: string) => void,
  SFX: Record<string, string>,
  setToast: (toast: { message: string; type: 'success' | 'error' | 'info' }) => void,
  MOCK_QUESTS: Quest[]
) {
  const [allQuests, setAllQuests] = useState<Quest[]>(MOCK_QUESTS);
  const [forgedQuest, setForgedQuest] = useState<ForgeState | null>(null);
  const [editingQuestId, setEditingQuestId] = useState<string | null>(null);
  const [isForging, setIsForging] = useState(false);
  const [forgeMaterial, setForgeMaterial] = useState('');
  const [forgeImage, setForgeImage] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'quests'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const firestoreQuests = snapshot.docs.map(
          (docSnap) => ({ id: docSnap.id, ...docSnap.data() }) as Quest
        );
        const combined: Quest[] = [...firestoreQuests];
        const firestoreTitles = new Set(firestoreQuests.map((q) => q.title));

        MOCK_QUESTS.forEach((mq) => {
          if (!firestoreTitles.has(mq.title)) {
            combined.push(mq);
          }
        });
        setAllQuests(combined);
      },
      (err) => {
        console.warn('Quests fetch failed:', err);
        handleFirestoreError(err, OperationType.LIST, 'quests');
      }
    );
    return () => unsubscribe();
  }, [user]);

  const generateQuestWithAI = async () => {
    if (!forgeMaterial.trim() && !forgeImage) return;

    setIsForging(true);
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        setToast({ message: 'AI API key not configured.', type: 'error' });
        setIsForging(false);
        return;
      }

      const ai = new GoogleGenAI({ apiKey });

      const prompt = `
        You are a Master Quest Designer for an educational RPG app called FLARE Node.
        Task: Create a highly engaging learning quest based on the provided material.
        Language: ${lang === 'en' ? 'English' : 'Indonesian'}
        
        Rules:
        1. Output ONLY a valid JSON object. No markdown formatting, no extra text.
        2. Strictly follow this JSON schema:
        {
          "title": "A cool RPG-style title for the lesson (e.g. 'The Calculus Crucible')",
          "subject": "The academic subject (e.g. 'Mathematics')",
          "difficulty": "Easy" | "Medium" | "Hard",
          "xp": number (between 100-500),
          "coins": number (between 20-100),
          "estimatedTime": "approx time like '30 mins'",
          "description": "An engaging RPG-style description of the mission. Set the scene and state the learning Goal.",
          "skills": ["Skill Name 1", "Skill Name 2"],
          "prerequisites": ["Existing Knowledge 1"],
          "objectives": [
            { 
              "id": "generate a unique string id",
              "title": "Clear objective or question title", 
              "description": "Educational context, hint, or instructional description",
              "type": "checkbox" | "multiple-choice" | "true-false" | "quiz" | "project",
              "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
              "correctOption": 0,
              "correctAnswer": true,
              "score": number,
              "feedback": "string",
              "criteria": ["Criterion 1", "Criterion 2"],
              "submissionPrompt": "string"
            }
          ]
        }
        3. Maximum 5 objectives. 
        4. CRITICAL: At least 2 objectives must be interactive.
        5. Use RPG terminology.
      `;

      let contents: {
        parts: Array<{ text?: string; inlineData?: { data: string; mimeType: string } }>;
      };
      if (forgeImage) {
        const base64Data = forgeImage.split(',')[1];
        contents = {
          parts: [{ text: prompt }, { inlineData: { data: base64Data, mimeType: 'image/jpeg' } }],
        };
      } else {
        contents = {
          parts: [{ text: prompt }, { text: '\nMaterial:\n' + forgeMaterial }],
        };
      }

      const response = await ai.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: contents,
      });

      const text = response.text || '';
      const jsonStr = text.replace(/```json|```/g, '').trim();
      const parsedQuest = JSON.parse(jsonStr) as Omit<ForgeState, 'id' | 'isAI'>;

      if (parsedQuest.objectives) {
        parsedQuest.objectives = parsedQuest.objectives.map((obj, i) => ({
          ...obj,
          id: obj.id || crypto.randomUUID(),
        }));
      }

      setForgedQuest({
        ...parsedQuest,
        isAI: true,
      });
      playSound(SFX.SUCCESS);
    } catch (err) {
      console.error('AI Generation failed:', err);
      setToast({ message: 'AI failed to forge the quest. Please try again.', type: 'error' });
    } finally {
      setIsForging(false);
    }
  };

  const publishForgedQuest = async (setActiveTab: (tab: string) => void) => {
    if (!forgedQuest) return;

    try {
      const questData = {
        ...forgedQuest,
        status: 'published',
        updatedAt: serverTimestamp(),
        createdBy: user?.uid,
      };

      if (editingQuestId && !editingQuestId.startsWith('ai-')) {
        await setDoc(doc(db, 'quests', editingQuestId), questData, { merge: true });
      } else {
        await addDoc(collection(db, 'quests'), {
          ...questData,
          createdAt: serverTimestamp(),
        });
        setToast({
          message: (t.forge as Record<string, string>).success || 'Quest published!',
          type: 'success',
        });
      }

      setActiveTab('quests');
      setForgedQuest(null);
      setForgeMaterial('');
      setForgeImage(null);
      setEditingQuestId(null);
      playSound(SFX.SUCCESS);
    } catch (err) {
      console.error('Publish failed:', err);
      setToast({ message: 'Failed to publish quest.', type: 'error' });
      handleFirestoreError(err, OperationType.WRITE, `quests/${editingQuestId || 'new'}`);
    }
  };

  const saveDraftQuest = async (setActiveTab: (tab: string) => void) => {
    if (!forgedQuest) return;

    try {
      const questData = {
        ...forgedQuest,
        status: 'draft',
        updatedAt: serverTimestamp(),
        createdBy: user?.uid,
      };

      if (editingQuestId && !editingQuestId.startsWith('ai-')) {
        await setDoc(doc(db, 'quests', editingQuestId), questData, { merge: true });
      } else {
        const docRef = await addDoc(collection(db, 'quests'), {
          ...questData,
          createdAt: serverTimestamp(),
        });
        setEditingQuestId(docRef.id);
      }

      setToast({
        message: (t.forge as Record<string, string>).draftSuccess || 'Draft saved!',
        type: 'success',
      });
      playSound(SFX.SUCCESS);
    } catch (err) {
      console.error('Draft save failed:', err);
      setToast({ message: 'Failed to save draft.', type: 'error' });
      handleFirestoreError(err, OperationType.WRITE, `quests/${editingQuestId || 'new'}`);
    }
  };

  const handleEditQuest = (quest: Quest, setActiveTab: (tab: string) => void) => {
    const { id, ...questData } = quest;
    setForgedQuest(questData as ForgeState);
    setEditingQuestId(id);
    setActiveTab('forge');
  };

  const handleManualForge = () => {
    setForgedQuest({
      title: 'New Quest',
      subject: 'General',
      difficulty: 'Medium',
      xp: 200,
      coins: 50,
      estimatedTime: '30 mins',
      description: 'A new adventure begins...',
      skills: [],
      prerequisites: [],
      objectives: [
        {
          id: crypto.randomUUID(),
          title: 'First Task',
          description: 'Complete the initial challenge.',
          type: 'checkbox',
        },
      ],
    });
    setEditingQuestId(null);
  };

  return {
    allQuests,
    forgedQuest,
    setForgedQuest,
    editingQuestId,
    setEditingQuestId,
    isForging,
    forgeMaterial,
    setForgeMaterial,
    forgeImage,
    setForgeImage,
    generateQuestWithAI,
    publishForgedQuest,
    saveDraftQuest,
    handleEditQuest,
    handleManualForge,
  };
}
