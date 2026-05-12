import React from 'react';
import { motion } from 'motion/react';
import {
  Users,
  Sword,
  ShieldCheck,
  BarChart3,
  Zap,
  HelpCircle,
  Sparkles,
  Database,
  Check,
} from 'lucide-react';
import { cn } from '../lib/utils';

interface TeacherDashboardProps {
  user: any;
  t: any;
  stats: {
    totalStudents: number;
    activeQuests: number;
    pendingGrades: number;
    avgScore: string;
  };
  submissions: any[];
  sosSignals: any[];
  resolveSos: (id: string) => void;
  messages: any[];
  setActiveTab: (tab: string) => void;
  setGradingSub: (sub: any) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  user,
  t,
  stats,
  submissions,
  sosSignals,
  resolveSos,
  messages,
  setActiveTab,
  setGradingSub,
}) => {
  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">
          {t.hello}, {user.displayName?.split(' ')[0]}! 👋
        </h2>
        <p className="text-slate-500 mt-1">Here's what's happening across your classrooms today.</p>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            label: 'Total Students',
            value: stats.totalStudents,
            icon: Users,
            color: 'text-violet-600',
            bg: 'bg-violet-50',
          },
          {
            label: 'Active Quests',
            value: stats.activeQuests,
            icon: Sword,
            color: 'text-sky-600',
            bg: 'bg-sky-50',
          },
          {
            label: 'Pending Grades',
            value: stats.pendingGrades,
            icon: ShieldCheck,
            color: 'text-rose-600',
            bg: 'bg-rose-50',
          },
          {
            label: 'Avg. Score',
            value: stats.avgScore,
            icon: BarChart3,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50',
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4"
          >
            <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', stat.bg)}>
              <stat.icon className={cn('w-6 h-6', stat.color)} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                {stat.label}
              </p>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 font-mono text-xs tracking-tight uppercase">
                Recent Submissions
              </h3>
              <button
                onClick={() => setActiveTab('guide')}
                className="text-xs font-bold text-violet-600 hover:text-violet-700 transition-colors uppercase tracking-widest"
              >
                View All
              </button>
            </div>
            <div className="divide-y divide-slate-50">
              {submissions
                .filter((s) => s.status === 'submitted')
                .slice(0, 5)
                .map((sub) => (
                  <div
                    key={sub.id}
                    className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={sub.userPhoto}
                        className="w-10 h-10 rounded-full border border-slate-100"
                      />
                      <div>
                        <p className="text-sm font-bold text-slate-900">{sub.userDisplayName}</p>
                        <p className="text-[10px] text-slate-400">
                          {sub.questTitle} • Waiting to be graded
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setGradingSub(sub);
                        setActiveTab('guide');
                      }}
                      className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-violet-600 transition-all shadow-sm"
                    >
                      Grade
                    </button>
                  </div>
                ))}
              {submissions.filter((s) => s.status === 'submitted').length === 0 && (
                <div className="p-12 text-center text-slate-400 text-sm italic">
                  No pending submissions. Your students are working hard!
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center justify-between text-sm uppercase tracking-tight">
              <span className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-rose-500" /> SOS Alerts
              </span>
              {sosSignals.filter((s) => s.status === 'pending').length > 0 && (
                <span className="bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full text-[10px] font-black">
                  {sosSignals.filter((s) => s.status === 'pending').length} Active
                </span>
              )}
            </h3>
            <div className="space-y-4">
              {sosSignals
                .filter((s) => s.status === 'pending')
                .slice(0, 5)
                .map((sos) => (
                  <div
                    key={sos.id}
                    className="p-4 bg-rose-50 rounded-xl border border-rose-100 flex gap-3 group relative overflow-hidden"
                  >
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 border border-rose-200 overflow-hidden">
                      {sos.userPhoto ? (
                        <img src={sos.userPhoto} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <HelpCircle className="w-4 h-4 text-rose-500" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-rose-900">
                          {sos.userDisplayName.split(' ')[0]} needs help!
                        </p>
                        <span className="text-[8px] font-bold text-rose-400 uppercase">
                          {sos.subject}
                        </span>
                      </div>
                      <p className="text-[10px] text-rose-600 line-clamp-1 italic mt-0.5">
                        "{sos.message}"
                      </p>
                      <p className="text-[8px] text-slate-400 mt-1 uppercase tracking-tighter">
                        Quest: {sos.questTitle}
                      </p>

                      <div className="mt-3 flex items-center gap-2">
                        <button
                          onClick={() => setActiveTab('hive')}
                          className="text-[10px] font-bold text-rose-700 underline hover:text-rose-900 transition-colors"
                        >
                          Respond in Hive
                        </button>
                        <button
                          onClick={() => resolveSos(sos.id)}
                          className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100 hover:bg-emerald-100 transition-all ml-auto"
                        >
                          Resolve
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              {sosSignals.filter((s) => s.status === 'pending').length === 0 && (
                <div className="text-center py-12 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                  <Check className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-20" />
                  <p className="text-slate-400 text-xs italic">No active requests for backup.</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-slate-900 rounded-2xl p-6 text-white overflow-hidden relative shadow-lg shadow-slate-200">
            <div className="relative z-10">
              <h3 className="font-bold text-lg mb-2">Forge New Quest</h3>
              <p className="text-slate-400 text-xs mb-4">
                Turn your teaching materials into interactive adventures with AI.
              </p>
              <button
                onClick={() => setActiveTab('forge')}
                className="w-full bg-violet-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-violet-700 transition-all shadow-lg"
              >
                <Sparkles className="w-4 h-4" /> Start Forge
              </button>
            </div>
            <Sparkles className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10 rotate-12" />
          </div>

          <div
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs group cursor-pointer hover:border-violet-200 transition-all"
            onClick={() => setActiveTab('bank')}
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-violet-50 group-hover:text-violet-500 transition-colors">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Question Bank</h4>
                <p className="text-[10px] text-slate-400">Browse your created quests.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
