import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import type { FirebaseUser } from 'firebase/auth';
import type { UserStats, Quest, SubmissionProgress } from '../../app/types';
import type { LocaleStrings } from '../../lib/locales';

interface StudentHomeViewProps {
  user: FirebaseUser;
  userStats: UserStats | null;
  t: LocaleStrings;
  lang: 'en' | 'id';
  activeQuests: Quest[];
  progressMap: Record<string, SubmissionProgress>;
  MascotDisplay: React.ComponentType<any>;
  XPProgress: React.ComponentType<any>;
  onJoinClass: () => void;
  onStartQuest: (quest: Quest) => void;
}

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function StudentHomeView({
  user,
  userStats,
  t,
  lang,
  activeQuests,
  progressMap,
  MascotDisplay,
  XPProgress,
  onJoinClass,
  onStartQuest,
}: StudentHomeViewProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {t.welcome}, {user.displayName?.split(' ')[0]}!
          </h1>
          <p className="text-slate-500 mt-1">{t.homeSub}</p>
        </div>
        <button
          onClick={onJoinClass}
          className="px-6 py-3 bg-slate-900 text-white rounded-full font-bold hover:bg-slate-800 transition-all shadow-lg flex items-center gap-2"
        >
          Join Class
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Level', value: userStats?.currentRank || 'Novice', icon: '🏆' },
          { label: 'XP', value: userStats?.currentPoints || 0, icon: '⚡' },
          { label: 'Coins', value: userStats?.goldCoins || 0, icon: '🪙' },
          { label: 'Streak', value: userStats?.streakCount || 0, icon: '🔥' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
            <div className="text-2xl mb-2">{stat.icon}</div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{stat.label}</p>
            <p className="text-xl font-bold text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Mascot & Evolution */}
      {userStats && (
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Your Companion</h3>
              <p className="text-sm text-slate-500">Watch it evolve as you learn!</p>
            </div>
            <XPProgress
              current={userStats.currentPoints}
              max={1000}
              label="To Next Level"
              color="violet"
            />
          </div>
          <MascotDisplay
            evolutionStage={userStats.evolutionStage}
            characterType={userStats.characterType}
            characterColor={userStats.characterColor}
            size="large"
          />
        </div>
      )}

      {/* Active Quests */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-4">{t.activeQuests}</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {activeQuests.map((quest) => (
            <div
              key={quest.id}
              className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs hover:shadow-md transition-all cursor-pointer"
              onClick={() => onStartQuest(quest)}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-violet-600 uppercase tracking-wider">
                  {quest.subject}
                </span>
                <span
                  className={cn(
                    'text-xs px-2 py-1 rounded-full font-bold',
                    quest.difficulty === 'Hard'
                      ? 'bg-rose-50 text-rose-500'
                      : 'bg-green-50 text-green-500'
                  )}
                >
                  {quest.difficulty}
                </span>
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">{quest.title}</h4>
              <p className="text-sm text-slate-500 mb-4 line-clamp-2">{quest.description}</p>
              <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                <span>⚡ {quest.xp} XP</span>
                <span>🪙 {quest.coins} Coins</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
