import React, { useState } from 'react';
import { Plus, Trash, Save, X, Edit, Check } from 'lucide-react';
import { LOCALES } from '@/lib/locales';
import {
  DIFFICULTY_XP_TABLE,
  type DifficultyLevel,
} from '@/features/gamification/constants/xpFormula';
import type { MCQuestion, TFQuestion, SAQuestion, EssayQuestion, Question } from './QuestionTypes';

type Props = {
  quest: any;
  setQuest: (quest: any) => void;
  lang: 'en' | 'id';
  t: any;
  onSave: () => void;
  onCancel: () => void;
};

const ManualForgeEditor: React.FC<Props> = ({ quest, setQuest, lang, t, onSave, onCancel }) => {
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);

  const currentLocale = LOCALES[lang];

  const handleTitleChange = (value: string) => {
    setQuest({ ...quest, title: value });
  };

  const handleDescriptionChange = (value: string) => {
    setQuest({ ...quest, description: value });
  };

  const handleDifficultyChange = (difficulty: DifficultyLevel) => {
    setQuest({
      ...quest,
      difficulty,
      xp: DIFFICULTY_XP_TABLE[difficulty].xp,
      coins: DIFFICULTY_XP_TABLE[difficulty].coins,
    });
  };

  const addQuestion = (type: 'mc' | 'tf' | 'sa' | 'essay') => {
    let newQuestion: Question;

    if (type === 'mc') {
      newQuestion = {
        id: Date.now().toString(),
        type: 'mc',
        question: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
      };
    } else if (type === 'tf') {
      newQuestion = {
        id: Date.now().toString(),
        type: 'tf',
        question: '',
        correctAnswer: true,
      };
    } else if (type === 'sa') {
      newQuestion = {
        id: Date.now().toString(),
        type: 'sa',
        question: '',
        answer: '',
      };
    } else {
      newQuestion = {
        id: Date.now().toString(),
        type: 'essay',
        question: '',
      };
    }

    setQuest({
      ...quest,
      questions: [...(quest.questions || []), newQuestion],
    });
    setEditingQuestionId(newQuestion.id);
  };

  const removeQuestion = (id: string) => {
    setQuest({
      ...quest,
      questions: quest.questions.filter((q: Question) => q.id !== id),
    });
    if (editingQuestionId === id) {
      setEditingQuestionId(null);
    }
  };

  const updateQuestion = (id: string, updates: Partial<Question>) => {
    setQuest({
      ...quest,
      questions: quest.questions.map((q: Question) => (q.id === id ? { ...q, ...updates } : q)),
    });
  };

  const updateMCQuestion = (id: string, field: keyof MCQuestion, value: any) => {
    setQuest({
      ...quest,
      questions: quest.questions.map((q: Question) => {
        if (q.id === id && q.type === 'mc') {
          return { ...q, [field]: value } as MCQuestion;
        }
        return q;
      }),
    });
  };

  const updateTFQuestion = (id: string, field: keyof TFQuestion, value: any) => {
    setQuest({
      ...quest,
      questions: quest.questions.map((q: Question) => {
        if (q.id === id && q.type === 'tf') {
          return { ...q, [field]: value } as TFQuestion;
        }
        return q;
      }),
    });
  };

  const updateSAQuestion = (id: string, field: keyof SAQuestion, value: any) => {
    setQuest({
      ...quest,
      questions: quest.questions.map((q: Question) => {
        if (q.id === id && q.type === 'sa') {
          return { ...q, [field]: value } as SAQuestion;
        }
        return q;
      }),
    });
  };

  const updateEssayQuestion = (id: string, field: keyof EssayQuestion, value: any) => {
    setQuest({
      ...quest,
      questions: quest.questions.map((q: Question) => {
        if (q.id === id && q.type === 'essay') {
          return { ...q, [field]: value } as EssayQuestion;
        }
        return q;
      }),
    });
  };

  const renderQuestionEditor = (question: Question) => {
    if (editingQuestionId !== question.id) {
      return (
        <div className="p-4 rounded-[20px] bg-gray-50 mb-3">
          <div className="flex justify-between items-center">
            <span className="font-medium capitalize">{question.type}</span>
            <div className="flex gap-2">
              <button
                onClick={() => setEditingQuestionId(question.id)}
                className="p-2 rounded-full hover:bg-gray-200 transition-colors"
              >
                <Edit size={16} />
              </button>
              <button
                onClick={() => removeQuestion(question.id)}
                className="p-2 rounded-full hover:bg-red-100 text-red-600 transition-colors"
              >
                <Trash size={16} />
              </button>
            </div>
          </div>
          <p className="mt-2 text-gray-700">{question.question}</p>
        </div>
      );
    }

    return (
      <div className="p-4 rounded-[20px] bg-white border border-gray-200 mb-3">
        <input
          type="text"
          value={question.question}
          onChange={(e) => {
            if (question.type === 'mc') updateMCQuestion(question.id, 'question', e.target.value);
            else if (question.type === 'tf')
              updateTFQuestion(question.id, 'question', e.target.value);
            else if (question.type === 'sa')
              updateSAQuestion(question.id, 'question', e.target.value);
            else if (question.type === 'essay')
              updateEssayQuestion(question.id, 'question', e.target.value);
          }}
          placeholder={currentLocale.questDetails.objectives}
          className="w-full p-2 rounded-lg border border-gray-300 mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {question.type === 'mc' && (
          <div className="space-y-2">
            {(question as MCQuestion).options.map((option, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`correct-${question.id}`}
                  checked={(question as MCQuestion).correctAnswer === idx}
                  onChange={() => updateMCQuestion(question.id, 'correctAnswer', idx)}
                  className="w-4 h-4"
                />
                <input
                  type="text"
                  value={option}
                  onChange={(e) => {
                    const newOptions = [...(question as MCQuestion).options];
                    newOptions[idx] = e.target.value;
                    updateMCQuestion(question.id, 'options', newOptions);
                  }}
                  placeholder={`Option ${idx + 1}`}
                  className="flex-1 p-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ))}
          </div>
        )}

        {question.type === 'tf' && (
          <div className="flex gap-4">
            <button
              onClick={() => updateTFQuestion(question.id, 'correctAnswer', true)}
              className={`px-4 py-2 rounded-lg ${(question as TFQuestion).correctAnswer === true ? 'bg-green-500 text-white' : 'bg-gray-200'}`}
            >
              True
            </button>
            <button
              onClick={() => updateTFQuestion(question.id, 'correctAnswer', false)}
              className={`px-4 py-2 rounded-lg ${(question as TFQuestion).correctAnswer === false ? 'bg-green-500 text-white' : 'bg-gray-200'}`}
            >
              False
            </button>
          </div>
        )}

        {question.type === 'sa' && (
          <input
            type="text"
            value={(question as SAQuestion).answer}
            onChange={(e) => updateSAQuestion(question.id, 'answer', e.target.value)}
            placeholder="Answer"
            className="w-full p-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        )}

        {question.type === 'essay' && (
          <textarea
            value={(question as EssayQuestion).question}
            onChange={(e) => updateEssayQuestion(question.id, 'question', e.target.value)}
            placeholder="Question"
            className="w-full p-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={3}
          />
        )}

        <div className="flex justify-end gap-2 mt-3">
          <button
            onClick={() => setEditingQuestionId(null)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 transition-colors"
          >
            <X size={16} />
            <span>Cancel</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 rounded-[40px] bg-white shadow-lg">
      <h2 className="text-2xl font-bold mb-6">{t('manualForge')}</h2>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">{t('questDetails.objectives')}</label>
        <input
          type="text"
          value={quest.title || ''}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="Quest Title"
          className="w-full p-3 rounded-[20px] border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Description</label>
        <textarea
          value={quest.description || ''}
          onChange={(e) => handleDescriptionChange(e.target.value)}
          placeholder="Quest Description"
          className="w-full p-3 rounded-[20px] border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={3}
        />
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Difficulty</label>
        <div className="flex gap-2 flex-wrap">
          {(['E', 'D', 'C', 'B', 'A', 'S'] as DifficultyLevel[]).map((level) => (
            <button
              key={level}
              onClick={() => handleDifficultyChange(level)}
              className={`px-4 py-2 rounded-[20px] font-medium transition-colors ${
                quest.difficulty === level
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 hover:bg-gray-300'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
        <div className="mt-2 text-sm text-gray-600">
          XP: {quest.xp || DIFFICULTY_XP_TABLE.C.xp} | Coins:{' '}
          {quest.coins || DIFFICULTY_XP_TABLE.C.coins}
        </div>
      </div>

      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <label className="block text-sm font-medium">Questions</label>
          <div className="flex gap-2">
            {(['mc', 'tf', 'sa', 'essay'] as const).map((type) => (
              <button
                key={type}
                onClick={() => addQuestion(type)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-[20px] bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors text-sm font-medium"
              >
                <Plus size={16} />
                {type.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {quest.questions && quest.questions.length > 0 ? (
          quest.questions.map((question: Question) => renderQuestionEditor(question))
        ) : (
          <p className="text-gray-500 italic">No questions added yet</p>
        )}
      </div>

      <div className="flex justify-end gap-4 mt-6">
        <button
          onClick={onCancel}
          className="flex items-center gap-2 px-6 py-3 rounded-[20px] bg-gray-200 hover:bg-gray-300 transition-colors font-medium"
        >
          <X size={20} />
          {t('exit')}
        </button>
        <button
          onClick={onSave}
          className="flex items-center gap-2 px-6 py-3 rounded-[20px] bg-green-500 hover:bg-green-600 text-white transition-colors font-medium"
        >
          <Save size={20} />
          {t('save')}
        </button>
      </div>
    </div>
  );
};

export { ManualForgeEditor };
