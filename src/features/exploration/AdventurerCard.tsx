import { User } from 'lucide-react'
import { cn } from '@/lib/utils'
import MascotDisplay from '@/components/ui/MascotDisplay'
import { DualXPDisplay } from '@/features/gamification/DualXPDisplay'
import { StreakShield } from '@/features/gamification/StreakShield'

interface AdventurerCardProps {
  user: any
  guildXP: number
  explorationXP: number
  streakCount: number
  totalQuests: number
  visibility: Record<string, boolean>
  lang: 'en' | 'id'
}

export function AdventurerCard({
  user,
  guildXP,
  explorationXP,
  streakCount,
  totalQuests,
  visibility,
  lang,
}: AdventurerCardProps) {
  const formatNumber = (num: number) =>
    new Intl.NumberFormat(lang === 'id' ? 'id-ID' : 'en-US').format(num)

  return (
    <div className="rounded-[40px] bg-white p-6 shadow-xl">
      <div className="flex flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <div className="h-32 w-32 rounded-full bg-gradient-to-br from-violet-500 to-emerald-500 p-1">
              <div className="h-full w-full rounded-full bg-white p-1">
                <div className="h-full w-full rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                  {user?.photoUrl ? (
                    <img
                      src={user.photoUrl}
                      alt={user?.name || 'User'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-16 w-16 text-gray-400" />
                  )}
                </div>
              </div>
            </div>
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-white px-4 py-1 shadow-lg">
              <span className="text-sm font-bold text-gray-700">
                {user?.name || 'Unknown'}
              </span>
            </div>
          </div>
        </div>

        <div className="w-full">
          <MascotDisplay xp={guildXP + explorationXP} type="adventurer" />
        </div>

        <div className="w-full">
          <DualXPDisplay
            guildXP={guildXP}
            explorationXP={explorationXP}
            lang={lang}
          />
        </div>

        <div className="grid w-full grid-cols-2 gap-4">
          <div className="rounded-2xl bg-slate-50 p-4 text-center">
            <div className="mb-2 text-sm text-slate-500">
              {lang === 'id' ? 'Peringkat Guild' : 'Guild Rank'}
            </div>
            <div className="text-lg font-bold text-violet-600">
              {lang === 'id' ? 'Novice' : 'Novice'}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 text-center">
            <div className="mb-2 text-sm text-slate-500">
              {lang === 'id' ? 'Peringkat Eksplorasi' : 'Exploration Rank'}
            </div>
            <div className="text-lg font-bold text-emerald-600">
              {lang === 'id' ? 'Novice' : 'Novice'}
            </div>
          </div>
        </div>

        <div className="flex w-full flex-col items-center gap-4">
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-center gap-2">
              <StreakShield
                streakCount={streakCount}
                streakShields={0}
                lang={lang}
              />
              <div className="text-xs font-medium text-slate-500">
                {lang === 'id' ? 'Hari Berturut-turut' : 'Day Streak'}
              </div>
            </div>
            <div className="h-12 w-px bg-slate-200" />
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-2 text-amber-500">
                <span className="text-2xl font-bold">{formatNumber(totalQuests)}</span>
              </div>
              <div className="text-xs font-medium text-slate-500">
                {lang === 'id' ? 'Total Quest Selesai' : 'Total Quests Completed'}
              </div>
            </div>
          </div>
        </div>

        <div className="w-full rounded-2xl bg-slate-50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">
              {lang === 'id' ? 'Pengaturan Visibility' : 'Visibility Settings'}
            </span>
            <span className="text-xs text-slate-500">
              {lang === 'id' ? 'Aktif' : 'Active'}
            </span>
          </div>
          <div className="space-y-2">
            {Object.entries(visibility).map(([key, value]) => (
              <div
                key={key}
                className="flex items-center justify-between rounded-lg bg-white px-3 py-2 shadow-sm"
              >
                <span className="text-sm text-slate-600 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </span>
                <div
                  className={cn(
                    'h-6 w-11 rounded-full transition-colors duration-300',
                    value ? 'bg-emerald-500' : 'bg-slate-300'
                  )}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
