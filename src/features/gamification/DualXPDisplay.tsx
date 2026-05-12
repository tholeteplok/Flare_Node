import { RANKS_V3 } from '@/features/gamification/constants/ranks';
import { cn } from '@/lib/utils';
import { Sparkles } from 'lucide-react';

interface DualXPDisplayProps {
  guildXP: number;
  explorationXP: number;
  lang: 'en' | 'id';
}

function getRankInfo(xp: number) {
  const rank = RANKS_V3.slice()
    .reverse()
    .find((r) => xp >= r.minXP);
  const current = rank || RANKS_V3[0];
  const currentIndex = RANKS_V3.findIndex((r) => r.id === current.id);
  const next = currentIndex < RANKS_V3.length - 1 ? RANKS_V3[currentIndex + 1] : null;
  return { current, next };
}

function getProgress(
  xp: number,
  currentRank: (typeof RANKS_V3)[number],
  nextRank: (typeof RANKS_V3)[number] | null
) {
  if (!nextRank) return 100;
  const prevThreshold = currentRank.minXP;
  const nextThreshold = nextRank.minXP;
  const range = nextThreshold - prevThreshold;
  const progress = Math.min(100, Math.max(0, ((xp - prevThreshold) / range) * 100));
  return Math.round(progress);
}

export function DualXPDisplay({ guildXP, explorationXP, lang }: DualXPDisplayProps) {
  const { current: guildRank, next: guildNext } = getRankInfo(guildXP);
  const { current: explorationRank, next: explorationNext } = getRankInfo(explorationXP);

  const currentPoints = Math.max(guildXP, explorationXP);
  const { current: overallRank, next: overallNext } = getRankInfo(currentPoints);
  const progressToNext = getProgress(currentPoints, overallRank, overallNext);

  const formatNumber = (num: number) =>
    new Intl.NumberFormat(lang === 'id' ? 'id-ID' : 'en-US').format(num);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-slate-900/50 p-4 border border-slate-700/50">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-violet-400">
              <span className="font-semibold">{lang === 'id' ? 'Guild XP' : 'Guild XP'}</span>
              <Sparkles size={16} className="text-violet-300" />
            </div>
            <span className="text-sm font-medium text-slate-300">{guildRank.label}</span>
          </div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-lg font-bold text-white">{formatNumber(guildXP)}</span>
            <span className="text-xs text-slate-400">{lang === 'id' ? 'poin' : 'points'}</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-700 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-violet-400 transition-all duration-500"
              style={{ width: `${getProgress(guildXP, guildRank, guildNext)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/50 p-4 border border-slate-700/50">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-emerald-400">
              <span className="font-semibold">
                {lang === 'id' ? 'Eksplorasi XP' : 'Exploration XP'}
              </span>
              <Sparkles size={16} className="text-emerald-300" />
            </div>
            <span className="text-sm font-medium text-slate-300">{explorationRank.label}</span>
          </div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-lg font-bold text-white">{formatNumber(explorationXP)}</span>
            <span className="text-xs text-slate-400">{lang === 'id' ? 'poin' : 'points'}</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-700 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-500"
              style={{ width: `${getProgress(explorationXP, explorationRank, explorationNext)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-gradient-to-r from-violet-900/30 to-emerald-900/30 p-4 border border-violet-500/30">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-violet-300">
            <Sparkles size={18} className="text-violet-200" />
            <span className="font-semibold">
              {lang === 'id' ? 'Total Saat Ini' : 'Current Total'}
            </span>
          </div>
          <span className="text-sm font-medium text-violet-200">{overallRank.label}</span>
        </div>
        <div className="flex items-center gap-3 mb-2">
          <span className="text-2xl font-bold text-white">{formatNumber(currentPoints)}</span>
          <span className="text-sm text-slate-400">{lang === 'id' ? 'poin' : 'points'}</span>
        </div>
        <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
          <span>{lang === 'id' ? 'Kemajuan ke rank berikutnya' : 'Progress to next rank'}</span>
          <span>{progressToNext}%</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-700 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-500 transition-all duration-500"
            style={{ width: `${progressToNext}%` }}
          />
        </div>
      </div>
    </div>
  );
}
