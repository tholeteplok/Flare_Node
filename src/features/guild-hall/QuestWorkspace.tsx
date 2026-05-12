import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Zap,
  Save,
  ArrowRight,
  Clock,
  HelpCircle,
  Target,
  ChevronLeft,
  Sparkles,
  Timer,
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { LOCALES } from '../../lib/locales';
import { playSound, SFX } from '../gamification/constants';
import { QuestCountdown } from '../../components/ui/QuestCountdown';
import { MCQuestion } from '@/features/forge/ManualForge/QuestionTypes/MCQuestion';
import { TFQuestion } from '@/features/forge/ManualForge/QuestionTypes/TFQuestion';
import { SAQuestion } from '@/features/forge/ManualForge/QuestionTypes/SAQuestion';
import { EssayQuestion } from '@/features/forge/ManualForge/QuestionTypes/EssayQuestion';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const QuestWorkspace = ({
  quest,
  lang,
  userId,
  onQuit,
  onComplete,
  onSOS,
  setToast,
}: {
  quest: any;
  lang: 'en' | 'id';
  userId: string;
  onQuit: () => void;
  onComplete: () => Promise<void>;
  onSOS: () => void;
  setToast: (t: any) => void;
}) => {
  if (!quest) return null;
  const t = LOCALES[lang].workspace;
  const [completedObjectives, setCompletedObjectives] = useState<number[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<number, any>>({});
  const [submitting, setSubmitting] = useState(false);
  const [saving, setSaving] = useState(false);
  const isLoaded = useRef(false);

  // Load progress
  useEffect(() => {
    const loadProgress = async () => {
      try {
        const submissionRef = doc(db, 'quests', quest.id, 'submissions', userId);
        const submissionSnap = await getDoc(submissionRef);
        if (submissionSnap.exists()) {
          const data = submissionSnap.data();
          if (data.completedObjectives) {
            setCompletedObjectives(data.completedObjectives);
          }
          if (data.userAnswers) {
            setUserAnswers(data.userAnswers);
          }
        }
      } catch (err) {
        console.error('Error loading progress:', err);
      } finally {
        isLoaded.current = true;
      }
    };
    loadProgress();
  }, [quest.id, userId]);

  const saveProgress = async (showToast = false) => {
    setSaving(true);
    try {
      const submissionRef = doc(db, 'quests', quest.id, 'submissions', userId);
      await setDoc(
        submissionRef,
        {
          userId: userId,
          completedObjectives: completedObjectives,
          userAnswers: userAnswers,
          updatedAt: serverTimestamp(),
          status: 'in-progress',
        },
        { merge: true }
      );
      if (showToast) {
        setToast({ message: t.saved, type: 'success' });
        playSound(SFX.SUCCESS);
      }
    } catch (err) {
      console.error('Error saving progress:', err);
      if (showToast) {
        setToast({ message: 'Failed to save progress', type: 'error' });
      }
    } finally {
      setSaving(false);
    }
  };

  const submitQuest = async () => {
    setSubmitting(true);
    try {
      const submissionRef = doc(db, 'quests', quest.id, 'submissions', userId);
      await setDoc(
        submissionRef,
        {
          userId: userId,
          completedObjectives: completedObjectives,
          userAnswers: userAnswers,
          submittedAt: serverTimestamp(),
          status: 'submitted',
        },
        { merge: true }
      );
    } catch (err) {
      console.error('Error submitting quest:', err);
    } finally {
      setSubmitting(false);
    }
  };

  // Auto-save progress
  useEffect(() => {
    if (!isLoaded.current) return;
    const timeoutId = setTimeout(() => saveProgress(false), 2000); // Debounce auto-save
    return () => clearTimeout(timeoutId);
  }, [completedObjectives, userAnswers, quest.id, userId]);

  const handleAnswer = (index: number, answer: any) => {
    const obj = quest.objectives[index];
    const newAnswers = { ...userAnswers, [index]: answer };
    setUserAnswers(newAnswers);

    let isCorrect = false;
    if (obj.type === 'multiple-choice') {
      isCorrect = parseInt(answer) === obj.correctOption;
    } else if (obj.type === 'true-false') {
      isCorrect = answer === obj.correctAnswer;
    }

    if (isCorrect) {
      if (!completedObjectives.includes(index)) {
        setCompletedObjectives([...completedObjectives, index]);
        playSound(SFX.SUCCESS);
      }
    } else {
      setCompletedObjectives(completedObjectives.filter((i) => i !== index));
      playSound(SFX.CLICK);
    }
  };

  const handleSAAnswer = (index: number, answer: string) => {
    const newAnswers = { ...userAnswers, [index]: answer };
    setUserAnswers(newAnswers);
  };

  const handleEssayAnswer = (index: number, answer: string) => {
    const newAnswers = { ...userAnswers, [index]: answer };
    setUserAnswers(newAnswers);
  };

  const toggleObjective = (index: number) => {
    const obj = quest.objectives[index];
    if (obj.type === 'multiple-choice' || obj.type === 'true-false') return;

    if (completedObjectives.includes(index)) {
      setCompletedObjectives(completedObjectives.filter((i) => i !== index));
    } else {
      setCompletedObjectives([...completedObjectives, index]);
    }
    playSound(SFX.CLICK);
  };

  const handleSAComplete = (index: number) => {
    if (!completedObjectives.includes(index)) {
      setCompletedObjectives([...completedObjectives, index]);
      playSound(SFX.SUCCESS);
    }
  };

  const handleEssayComplete = (index: number) => {
    if (!completedObjectives.includes(index)) {
      setCompletedObjectives([...completedObjectives, index]);
      playSound(SFX.SUCCESS);
    }
  };

  const isAllDone = completedObjectives.length === (quest.objectives || []).length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[100] bg-[#F4F7FE] flex flex-col"
    >
      <header className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onQuit}
            className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-black uppercase text-violet-500 tracking-widest">
                {t.activeQuest}
              </p>
              {saving && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-[10px] text-slate-400 animate-pulse font-medium"
                >
                  (Saving...)
                </motion.span>
              )}
            </div>
            <h2 className="font-bold text-slate-900">{quest.title}</h2>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={onSOS}
            className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 rounded-full text-xs font-black uppercase tracking-widest ring-1 ring-rose-100 hover:bg-rose-100 transition-all active:scale-95"
          >
            <Zap className="w-4 h-4" />
            Call for Backup
          </button>
          <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-600 rounded-full text-xs font-bold ring-1 ring-amber-100">
            <Sparkles className="w-4 h-4" />
            {quest.xp} XP
          </div>
          {quest.deadline && (
            <div className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 rounded-full text-xs font-bold ring-1 ring-rose-100">
              <Clock className="w-4 h-4" />
              <QuestCountdown deadline={quest.deadline} />
            </div>
          )}
          <button
            onClick={onQuit}
            className="px-4 py-2 rounded-xl text-slate-400 font-bold hover:bg-rose-50 hover:text-rose-500 transition-all text-xs"
          >
            {t.quit}
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6 flex flex-col md:flex-row gap-8 max-w-7xl mx-auto w-full">
        <div className="flex-[2] space-y-8">
          <div className="bg-white rounded-[40px] p-8 shadow-xs border border-slate-50">
            {quest.deadline && (
              <div className="mb-8 p-6 bg-linear-to-r from-rose-50 to-orange-50 rounded-3xl border border-rose-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-200">
                    <Timer className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-rose-500 tracking-widest leading-none mb-1">
                      Time Remaining
                    </p>
                    <div className="text-2xl font-black text-slate-900 leading-none">
                      <QuestCountdown deadline={quest.deadline} />
                    </div>
                  </div>
                </div>
                <div className="text-right hidden sm:block">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                    Status
                  </p>
                  <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-600 text-xs font-black uppercase tracking-tighter">
                    Active Raid
                  </span>
                </div>
              </div>
            )}
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <Target className="w-4 h-4" /> {t.objectives}
              </h3>
              <span className="text-xs font-bold text-slate-400 font-mono">
                {completedObjectives.length} / {quest.objectives.length}
              </span>
            </div>

            <div className="space-y-4">
              {quest.objectives.map((obj: any, i: number) => {
                const isCompleted = completedObjectives.includes(i);
                const currentAnswer = userAnswers[i];

                return (
                  <div
                    key={i}
                    className={cn(
                      'w-full flex flex-col gap-4 p-5 rounded-3xl border-2 transition-all text-left group',
                      isCompleted
                        ? 'bg-emerald-50 border-emerald-100'
                        : 'bg-white border-slate-100 shadow-xs'
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={cn(
                          'w-8 h-8 rounded-xl border-2 flex items-center justify-center shrink-0 transition-all mt-1',
                          isCompleted
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'bg-white border-slate-200 text-slate-300'
                        )}
                      >
                        {isCompleted ? <Check className="w-5 h-5" /> : i + 1}
                      </div>
                      <div className="flex-1">
                        <span
                          className={cn(
                            'font-bold text-sm block mb-1',
                            isCompleted
                              ? 'text-emerald-700 line-through opacity-60'
                              : 'text-slate-800'
                          )}
                        >
                          {typeof obj === 'string' ? obj : obj.title}
                        </span>
                        {typeof obj !== 'string' && obj.description && (
                          <p
                            className={cn(
                              'text-xs leading-relaxed transition-opacity',
                              isCompleted ? 'text-emerald-600/50' : 'text-slate-500'
                            )}
                          >
                            {obj.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {obj.type === 'multiple-choice' && (
                      <div className="ml-12">
                        <MCQuestion
                          question={obj.question || obj.title}
                          options={obj.options || []}
                          correctOption={obj.correctOption}
                          userAnswer={currentAnswer}
                          isCompleted={isCompleted}
                          onAnswer={(opt) => handleAnswer(i, opt)}
                          lang={lang}
                        />
                      </div>
                    )}

                    {obj.type === 'true-false' && (
                      <div className="ml-12">
                        <TFQuestion
                          question={obj.question || obj.title}
                          correctAnswer={obj.correctAnswer}
                          userAnswer={currentAnswer}
                          isCompleted={isCompleted}
                          onAnswer={(ans) => handleAnswer(i, ans)}
                          lang={lang}
                        />
                      </div>
                    )}

                    {obj.type === 'short-answer' && (
                      <div className="ml-12">
                        <SAQuestion
                          question={obj.question || obj.title}
                          correctAnswer={obj.correctAnswer}
                          userAnswer={currentAnswer}
                          isCompleted={isCompleted}
                          onAnswer={(ans) => handleSAAnswer(i, ans)}
                          lang={lang}
                        />
                        {isCompleted && (
                          <p className="ml-12 mt-2 text-xs text-emerald-600 font-medium">
                            {lang === 'id'
                              ? 'Selesai - Menunggu Grading Queue'
                              : 'Submitted - Waiting for Grading Queue'}
                          </p>
                        )}
                      </div>
                    )}

                    {obj.type === 'essay' && (
                      <div className="ml-12">
                        <EssayQuestion
                          question={obj.question || obj.title}
                          rubric={obj.rubric || ''}
                          userAnswer={currentAnswer}
                          isCompleted={isCompleted}
                          onAnswer={(ans) => handleEssayAnswer(i, ans)}
                          lang={lang}
                        />
                        {isCompleted && (
                          <p className="ml-12 mt-2 text-xs text-emerald-600 font-medium">
                            {lang === 'id'
                              ? 'Dikumpulkan - Menunggu Grading Queue'
                              : 'Submitted - Waiting for Grading Queue'}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-6">
          <div className="bg-linear-to-br from-violet-600 to-indigo-700 rounded-[40px] p-8 text-white shadow-2xl relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <h4 className="font-bold text-xl">{t.progress}</h4>
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                  <Zap
                    className={cn(
                      'w-5 h-5 transition-colors',
                      isAllDone ? 'text-amber-400 fill-amber-400' : 'text-white/40'
                    )}
                  />
                </div>
              </div>

              {/* Flare Gauge: Visual fill container */}
              <div className="relative h-48 w-full bg-white/5 rounded-3xl border border-white/10 mb-8 overflow-hidden flex items-end p-4">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{
                    height: `${(completedObjectives.length / quest.objectives.length) * 100}%`,
                  }}
                  className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-violet-400/40 via-emerald-400/40 to-emerald-400 shadow-[0_-20px_40px_rgba(52,211,153,0.3)]"
                />

                {/* Energy Orbs */}
                <div className="relative z-10 w-full flex flex-wrap gap-3 justify-center">
                  {quest.objectives.map((_: any, i: number) => {
                    const isCompleted = completedObjectives.includes(i);
                    return (
                      <motion.div
                        key={i}
                        initial={false}
                        animate={{
                          scale: isCompleted ? [1, 1.2, 1] : 1,
                          backgroundColor: isCompleted
                            ? 'rgb(52, 211, 153)'
                            : 'rgba(255, 255, 255, 0.1)',
                        }}
                        className={cn(
                          'w-4 h-4 rounded-full border border-white/20',
                          isCompleted && 'shadow-[0_0_15px_rgba(52,211,153,0.8)]'
                        )}
                      />
                    );
                  })}
                </div>

                {/* Glass highlight */}
                <div className="absolute inset-0 bg-linear-to-tr from-white/10 to-transparent pointer-events-none" />
              </div>

              <div className="space-y-4">
                <div className="h-4 bg-white/10 rounded-full overflow-hidden border border-white/10 p-0.5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${(completedObjectives.length / quest.objectives.length) * 100}%`,
                      backgroundColor: isAllDone ? 'rgb(52, 211, 153)' : 'rgb(167, 139, 250)',
                    }}
                    className={cn(
                      'h-full rounded-full transition-colors',
                      isAllDone && 'animate-pulse'
                    )}
                  />
                </div>
                <p className="text-center text-violet-100 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2">
                  <span className="opacity-60">Status:</span>
                  <span className={cn(isAllDone ? 'text-emerald-400' : 'text-white')}>
                    {Math.round((completedObjectives.length / quest.objectives.length) * 100)}%{' '}
                    {isAllDone ? 'Charged' : 'Complete'}
                  </span>
                </p>
              </div>

              <div className="mt-8 space-y-3">
                <button
                  onClick={() => saveProgress(true)}
                  disabled={saving || submitting}
                  className={cn(
                    'w-full py-4 rounded-3xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2 border-2',
                    saving
                      ? 'bg-slate-50 border-slate-100 text-slate-400'
                      : 'bg-white border-violet-100 text-violet-600 hover:bg-violet-50'
                  )}
                >
                  {saving ? (
                    <div className="w-4 h-4 border-2 border-slate-200 border-t-violet-400 rounded-full animate-spin" />
                  ) : (
                    <>
                      <Save className="w-4 h-4" /> {t.saveDraft}
                    </>
                  )}
                </button>
                <button
                  disabled={!isAllDone || submitting}
                  onClick={async () => {
                    await submitQuest();
                    await onComplete();
                  }}
                  className={cn(
                    'w-full py-5 rounded-3xl font-black uppercase tracking-widest text-sm transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2',
                    isAllDone
                      ? 'bg-white text-violet-600 hover:bg-violet-50'
                      : 'bg-white/10 text-white/40 cursor-not-allowed border border-white/10'
                  )}
                >
                  {submitting ? (
                    <div className="w-5 h-5 border-2 border-violet-600/30 border-t-violet-600 rounded-full animate-spin" />
                  ) : (
                    <>
                      {t.submit} <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </div>
            <Sparkles className="absolute -bottom-4 -right-4 w-32 h-32 text-white/5 rotate-12" />
          </div>

          <div className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-xs">
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
              <HelpCircle className="w-4 h-4" /> Quick Help
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed italic">
              "Focus on completing each objective one by one. Once all are green, you can submit
              your progress to earn XP and rewards!"
            </p>
          </div>
        </div>
      </main>
    </motion.div>
  );
};
