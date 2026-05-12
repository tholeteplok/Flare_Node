import { useState } from 'react';
import { db } from '@/lib/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { DIFFICULTY_XP_TABLE } from '@/features/gamification/constants/xpFormula';
import type { ForgeState } from '@/app/types';

export function useForge() {
  const [forgeMaterial, setForgeMaterial] = useState('');
  const [forgeImage, setForgeImage] = useState<string | null>(null);
  const [forgedQuest, setForgedQuest] = useState<ForgeState | null>(null);
  const [isForging, setIsForging] = useState(false);
  const [editingQuestId, setEditingQuestId] = useState<string | null>(null);

  const generateQuestWithAI = async (material: string, image: string | null, lang: 'en' | 'id') => {
    setIsForging(true);
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        console.error('Gemini API key not configured. Set VITE_GEMINI_API_KEY in .env');
        setIsForging(false);
        return;
      }

      const prompt = `Create an educational quest from this material:
Language: ${lang}
Material: ${material}
${image ? 'Reference image provided' : ''}

Return JSON with: title, description, subject, difficulty (E/D/C/B/A/S), xp, coins, objectives array.`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      const data = await response.json();
      const questText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

      let questData: ForgeState;
      try {
        const jsonStart = questText.indexOf('{');
        const jsonEnd = questText.lastIndexOf('}') + 1;
        questData = JSON.parse(questText.slice(jsonStart, jsonEnd)) as ForgeState;
      } catch {
        questData = {
          title: 'Generated Quest',
          description: questText.substring(0, 200),
          subject: 'General',
          difficulty: 'Medium',
          xp: DIFFICULTY_XP_TABLE.C.xp,
          coins: DIFFICULTY_XP_TABLE.C.coins,
          estimatedTime: '30 mins',
          skills: [],
          prerequisites: [],
          objectives: [],
        };
      }

      setForgedQuest({
        ...questData,
        isAI: true,
      });
    } catch (error) {
      console.error('AI generation failed:', error);
    } finally {
      setIsForging(false);
    }
  };

  const publishForgedQuest = async (quest: ForgeState, userId: string, lang: 'en' | 'id') => {
    try {
      const questRef = doc(db, 'quests');
      const questId = questRef.id;
      const questData: Record<string, unknown> = {
        ...quest,
        id: questId,
        status: 'published',
        createdAt: new Date().toISOString(),
        createdBy: userId,
      };
      await setDoc(questRef, questData);
      return questId;
    } catch (error) {
      console.error('Failed to publish quest:', error);
      throw error;
    }
  };

  const saveDraftQuest = async (quest: ForgeState, userId: string) => {
    try {
      const draftRef = doc(db, 'userDrafts');
      const draftId = draftRef.id;
      const draftData = {
        ...quest,
        id: draftId,
        status: 'draft',
        createdAt: new Date().toISOString(),
        createdBy: userId,
      };

      await setDoc(draftRef, draftData);
      return draftId;
    } catch (error) {
      console.error('Failed to save draft:', error);
      throw error;
    }
  };

  const handleManualForge = (quest: ForgeState) => {
    setForgeMaterial('');
    setForgeImage(null);
    setForgedQuest(quest);
    setIsForging(false);
  };

  const handleEditQuest = (quest: ForgeState & { id?: string }) => {
    const { id, ...questData } = quest;
    setForgedQuest(questData);
    setEditingQuestId(id || null);
    setIsForging(false);
  };

  return {
    forgeMaterial,
    setForgeMaterial,
    forgeImage,
    setForgeImage,
    forgedQuest,
    setForgedQuest,
    isForging,
    editingQuestId,
    setEditingQuestId,
    generateQuestWithAI,
    publishForgedQuest,
    saveDraftQuest,
    handleManualForge,
    handleEditQuest,
  };
}
