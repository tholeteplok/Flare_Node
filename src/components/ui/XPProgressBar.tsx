// FLARE Node - XP Progress Bar Component
// Sprint 0: Extracted from App.tsx

import { motion } from 'motion/react';
import { RANKS, getRankByXP } from '@/features/gamification/constants/ranks';

interface XPProgressProps {
  currentXP: number;
}

export function XPProgress({ currentXP }: XPProgressProps) {
  const { rank, next, min, max } = getRankByXP(currentXP);
  const progress = max ? (currentXP - min) / (max - min) : 1;

  return (
    <div className="w-full">
      <div className="flex justify-between items-end mb-1">
        <span className="text-xs font-mono font-medium text-slate-500 uppercase tracking-wider">
          {RANKS[rank as keyof typeof RANKS].label} Rank
        </span>
        <span className="text-xs font-mono text-slate-400">
          {currentXP} XP
        </span>
      </div>
      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress * 100}%` }}
          className="h-full bg-linear-to-r from-violet-500 to-sky-400"
        />
      </div>
      {next && (
        <span className="text-[10px] text-slate-400 mt-1 block">
          {min + (max || 0) - currentXP} XP to {RANKS[next as keyof typeof RANKS].label}
        </span>
      )}
    </div>
  );
}
