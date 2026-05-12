import React from 'react';
import { motion } from 'motion/react';
import {
  Timer,
  Trophy,
  Sword,
  Shield,
  ChevronRight,
  Flame,
  Star,
  Target,
  Sparkles,
} from 'lucide-react';
import { StudentJoinClass } from './StudentJoinClass';

interface StudentDashboardProps {
  user: any;
  userStats: any;
  t: any;
  lang: 'en' | 'id';
  activeQuests: any[];
  progressMap: Record<string, any>;
  MascotDisplay: any;
  XPProgress: any;
  onJoinClass?: () => void;
  onStartQuest: (quest: any) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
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
}) => {
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-linear-to-br from-violet-600 to-indigo-700 rounded-[40px] p-8 md:p-12 text-white shadow-2xl">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <Shield className="w-80 h-80 rotate-12" />
        </div>

        <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <header>
              <h2 className="text-4xl font-bold mb-2 tracking-tight">
                {t.hello}, {user.displayName?.split(' ')[0]}! 👋
              </h2>
              <p className="text-violet-100 text-sm md:text-base leading-relaxed opacity-90">
                {t.raid}
              </p>
            </header>

            <div className="flex flex-wrap gap-4">
              <div className="bg-white/10 backdrop-blur-md rounded-[24px] p-5 border border-white/10 min-w-[140px] flex-1">
                <div className="flex items-center gap-2 text-white/60 text-[10px] uppercase font-black tracking-widest mb-1">
                  <Flame className="w-3 h-3 text-orange-400" /> {t.streak}
                </div>
                <div className="text-2xl font-bold">{userStats?.streakCount || 1} 🔥</div>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-[24px] p-5 border border-white/10 min-w-[140px] flex-1">
                <div className="flex items-center gap-2 text-white/60 text-[10px] uppercase font-black tracking-widest mb-1">
                  <Trophy className="w-3 h-3 text-amber-400" /> Rank
                </div>
                <div className="text-xl font-bold flex items-center gap-2">
                  {userStats?.currentRank?.toUpperCase() || 'COAL'}
                </div>
              </div>
            </div>

            <div className="bg-black/10 backdrop-blur-lg rounded-[24px] p-6 border border-white/10 max-w-sm">
              <XPProgress currentXP={userStats?.currentPoints || 0} />
            </div>
          </div>

          <div className="flex justify-center md:justify-end lg:pr-12">
            <MascotDisplay
              xp={userStats?.currentPoints || 0}
              type={userStats?.characterType}
              color={userStats?.characterColor}
            />
          </div>
        </div>
      </section>

      {/* Action Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Sword className="w-5 h-5 text-slate-400" /> Your Active Raids
            </h3>
            <button className="text-xs font-bold text-violet-600 hover:underline uppercase tracking-widest">
              {t.viewAll}
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {activeQuests.length > 0 ? (
              activeQuests.map((quest) => {
                const progress = progressMap[quest.id];
                const completedCount = progress?.completedObjectives?.length || 0;
                const totalCount = quest.objectives?.length || 1;
                const percent = Math.round((completedCount / totalCount) * 100);

                return (
                  <div
                    key={quest.id}
                    className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-xs hover:shadow-xl transition-all group relative overflow-hidden"
                  >
                    {progress && (
                      <div className="absolute top-0 left-0 w-full h-1 bg-slate-100">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percent}%` }}
                          className="h-full bg-emerald-500"
                        />
                      </div>
                    )}
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-black uppercase tracking-widest text-violet-500">
                        {quest.subject}
                      </span>
                      <div className="flex items-center gap-1.5 bg-amber-50 px-2 py-1 rounded-full">
                        <Sparkles className="w-3 h-3 text-amber-400" />
                        <span className="text-[10px] font-bold text-amber-600">{quest.xp} XP</span>
                      </div>
                    </div>
                    <h4 className="font-bold text-slate-900 mb-2 truncate">{quest.title}</h4>
                    <p className="text-xs text-slate-400 mb-4 line-clamp-2 leading-relaxed">
                      {quest.description}
                    </p>

                    {progress && (
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                          Progress
                        </span>
                        <span className="text-[10px] font-bold text-emerald-600">
                          {completedCount}/{totalCount} objectives
                        </span>
                      </div>
                    )}

                    <button
                      onClick={() => onStartQuest(quest)}
                      className="w-full bg-slate-50 text-slate-900 py-3 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                      {progress ? 'Continue Raid' : 'Enter Raid'}{' '}
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full p-12 text-center bg-white rounded-[32px] border border-slate-200 border-dashed space-y-4">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                  <Target className="w-8 h-8 text-slate-200" />
                </div>
                <div>
                  <p className="font-bold text-slate-900">No active quests</p>
                  <p className="text-xs text-slate-400">
                    Head to the Quest Map to start your next challenge.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8">
          <div className="space-y-4">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">
              Adventure Groups
            </h3>
            <StudentJoinClass user={user} onJoined={onJoinClass} />
          </div>

          <div className="bg-slate-900 rounded-[32px] p-8 text-white relative overflow-hidden group shadow-xl">
            <div className="relative z-10">
              <div className="w-10 h-10 bg-violet-600 rounded-xl mb-4 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Star className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-lg mb-2">Power Up Daily</h4>
              <p className="text-slate-400 text-xs mb-6 leading-relaxed">
                Consistency is key to evolution. Maintain your streak to earn bonus multiplier
                rewards.
              </p>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-violet-600 w-1/3" />
              </div>
              <p className="text-[10px] text-slate-500 mt-2 font-mono">1/3 Tasks Completed today</p>
            </div>
            <Sparkles className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10 rotate-12 group-hover:scale-125 transition-transform" />
          </div>
        </div>
      </div>
    </div>
  );
};
