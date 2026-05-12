import { Shield, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StreakShieldProps {
  streakCount: number;
  streakShields: number;
  lang: 'en' | 'id';
}

export function StreakShield({ streakCount, streakShields, lang }: StreakShieldProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1 text-amber-500">
        <Flame size={18} fill="currentColor" />
        <span className="font-semibold">{streakCount}</span>
      </div>
      {streakShields > 0 && (
        <div className="group relative">
          <Shield size={18} className="text-gray-500" />
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block whitespace-nowrap rounded bg-gray-800 px-2 py-1 text-xs text-white z-10">
            {lang === 'id' ? `Pelindung: ${streakShields}` : `Shields: ${streakShields}`}
          </div>
        </div>
      )}
    </div>
  );
}
