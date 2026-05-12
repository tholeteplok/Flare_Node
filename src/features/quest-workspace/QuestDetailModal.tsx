// FLARE Node - Quest Detail Modal Component
// Sprint 0: Extracted from App.tsx

import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Map as MapIcon,
  Sparkles,
  Coins,
  Clock,
  Target,
  ShieldCheck,
  Layout,
  Check,
  ArrowRight,
  X,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { LOCALES } from '@/lib/locales';
import { QuestCountdown } from '@/components/ui/QuestCountdown';
import type { Quest } from '@/app/types';

interface QuestDetailModalProps {
  quest: Quest | null;
  onClose: () => void;
  onStart: (q: Quest) => Promise<void>;
  onBackup: (q: Quest) => void;
  lang: 'en' | 'id';
  progress?: {
    completedObjectives?: number[];
  };
}

export function QuestDetailModal({
  quest,
  onClose,
  onStart,
  onBackup,
  lang,
  progress,
}: QuestDetailModalProps) {
  const [starting, setStarting] = useState(false);

  if (!quest) return null;

  const t = LOCALES[lang].questDetails;
  const completedIndices = progress?.completedObjectives || [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[250] flex items-center justify-center p-6"
    >
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.95, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, y: 20, opacity: 0 }}
        className="relative bg-white rounded-[40px] shadow-2xl max-w-4xl w-full overflow-hidden flex flex-col md:flex-row h-full max-h-[85vh]"
      >
        {/* Left Panel - Quest Info */}
        <div className="w-full md:w-1/3 bg-linear-to-br from-violet-600 to-indigo-700 p-8 text-white flex flex-col justify-between overflow-hidden relative overflow-y-auto">
          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
            <MapIcon className="w-56 h-56 rotate-12 translate-x-12 -translate-y-12" />
          </div>

          <div className="relative z-10 space-y-6">
            <span className="text-xs font-bold uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full">
              {quest.subject}
            </span>
            <h2 className="text-3xl font-bold leading-tight">{quest.title}</h2>
            <p className="text-violet-100 text-sm leading-relaxed">{quest.description}</p>
          </div>

          <div className="relative z-10 space-y-4 mt-8">
            <div className="bg-white/10 p-5 rounded-3xl backdrop-blur-md border border-white/10">
              <p className="text-[10px] font-black uppercase text-violet-200 mb-2 tracking-widest">
                {t.rewards}
              </p>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-300" />
                <span className="font-black text-2xl">{quest.xp} XP</span>
              </div>
            </div>
            <div className="bg-white/10 p-5 rounded-3xl backdrop-blur-md border border-white/10">
              <p className="text-[10px] font-black uppercase text-violet-200 mb-2 tracking-widest">
                {t.loot}
              </p>
              <div className="flex items-center gap-2">
                <Coins className="w-5 h-5 text-yellow-400" />
                <span className="font-black text-2xl">{quest.coins} G</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Quest Details */}
        <div className="w-full md:w-2/3 flex flex-col bg-white overflow-hidden">
          {/* Progress Bar */}
          <div className="px-8 py-4 border-b border-slate-50 bg-slate-50/30">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                  <Zap className="w-3 h-3 text-amber-500 fill-amber-500" /> Mastery Progress
                </span>
                <span className="text-[10px] font-black uppercase text-emerald-500 tracking-widest leading-none bg-emerald-50 px-2 py-0.5 rounded-full">
                  {Math.round((completedIndices.length / (quest.objectives?.length || 1)) * 100)}%
                </span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${(completedIndices.length / (quest.objectives?.length || 1)) * 100}%`,
                  }}
                  className="h-full bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.4)]"
                />
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-8 overflow-y-auto space-y-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-400">
                <Clock className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  {t.estTime}: {quest.estimatedTime}
                </span>
              </div>
              <div
                className={cn(
                  'text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-widest',
                  quest.difficulty === 'Hard'
                    ? 'bg-rose-50 text-rose-500'
                    : 'bg-green-50 text-green-500'
                )}
              >
                {quest.difficulty} Level
              </div>
            </div>

            {/* Skills & Prerequisites */}
            <div className="grid sm:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Target className="w-4 h-4" /> {t.targetedSkills}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(quest.skills || []).map((skill: string, i: number) => (
                    <span
                      key={`${skill}-${i}`}
                      className="px-3 py-1.5 bg-slate-50 text-slate-600 rounded-xl text-xs font-bold border border-slate-100"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" /> {t.prerequisites}
                </h3>
                <div className="space-y-2">
                  {(quest.prerequisites || []).map((pre: string, i: number) => (
                    <div
                      key={`${pre}-${i}`}
                      className="flex items-center gap-3 text-slate-600 text-xs font-medium"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                      {pre}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Objectives */}
            <div className="space-y-6 pt-6 border-t border-slate-100">
              <h3 className="text-xs font-black text-slate-400 tracking-widest flex items-center gap-2">
                <Layout className="w-4 h-4" /> {t.objectives}
              </h3>
              <div className="grid gap-3">
                {(quest.objectives || []).map((obj: any, i: number) => {
                  const isCompleted = completedIndices.includes(i);
                  return (
                    <div
                      key={`obj-${quest.id}-${i}`}
                      className={cn(
                        'flex flex-col gap-1 p-4 rounded-2xl group border transition-all',
                        isCompleted
                          ? 'bg-emerald-50 border-emerald-100'
                          : 'bg-slate-50/50 border-transparent hover:border-slate-100 hover:bg-slate-50'
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={cn(
                            'w-6 h-6 rounded-lg border flex items-center justify-center text-[10px] font-bold transition-all',
                            isCompleted
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'bg-white border-slate-200 text-slate-400 group-hover:bg-violet-600 group-hover:border-violet-600 group-hover:text-white'
                          )}
                        >
                          {isCompleted ? <Check className="w-3 h-3" /> : i + 1}
                        </div>
                        <span
                          className={cn(
                            'text-xs font-bold',
                            isCompleted
                              ? 'text-emerald-700 line-through opacity-60'
                              : 'text-slate-600'
                          )}
                        >
                          {typeof obj === 'string' ? obj : obj?.title || 'Objective'}
                        </span>
                      </div>
                      {typeof obj !== 'string' && obj?.description && (
                        <p
                          className={cn(
                            'text-[10px] ml-10 mt-0.5',
                            isCompleted ? 'text-emerald-600/50' : 'text-slate-400'
                          )}
                        >
                          {obj.description}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-8 border-t border-slate-100">
            <div className="flex gap-4">
              <button
                disabled={starting}
                onClick={() => onBackup(quest)}
                className="flex-1 py-5 px-6 rounded-3xl border-2 border-rose-100 text-rose-500 font-bold hover:bg-rose-50 transition-all flex items-center justify-center gap-2 text-sm active:scale-95 disabled:opacity-50"
              >
                <Target className="w-5 h-5" />
                {t.backup}
              </button>
              <button
                disabled={starting}
                onClick={async () => {
                  setStarting(true);
                  await onStart(quest);
                  setStarting(false);
                  onClose();
                }}
                className="flex-[2] bg-slate-900 text-white py-5 px-8 rounded-3xl font-bold hover:bg-violet-600 transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-3 disabled:bg-slate-400"
              >
                {starting ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    {t.enterQuest} <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 w-10 h-10 bg-slate-900/10 hover:bg-slate-900/20 rounded-full flex items-center justify-center text-slate-900 transition-all z-50 group backdrop-blur-sm"
          aria-label="Close"
        >
          <X className="w-5 h-5 group-hover:scale-110 transition-transform" />
        </button>
      </motion.div>
    </motion.div>
  );
}
