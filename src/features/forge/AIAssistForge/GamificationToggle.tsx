import { Sparkles } from 'lucide-react'
import React from 'react'
import { cn } from '@/lib/utils'

interface GamificationToggleProps {
  enabled: boolean
  onToggle: (enabled: boolean) => void
  lang: 'en' | 'id'
}

const GamificationToggle: React.FC<GamificationToggleProps> = ({ enabled, onToggle, lang }) => {
  const labels = {
    en: {
      label: 'Gamification with AI',
      previewOn: 'RPG mode enabled',
      previewOff: 'RPG mode disabled'
    },
    id: {
      label: 'Gamifikasi dengan AI',
      previewOn: 'Mode RPG aktif',
      previewOff: 'Mode RPG nonaktif'
    }
  }

  const currentLabels = labels[lang]

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-violet-600" />
          <span className="font-medium text-slate-900 dark:text-white">
            {currentLabels.label}
          </span>
        </div>
        <button
          onClick={() => onToggle(!enabled)}
          className={cn(
            'relative h-6 w-11 rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-violet-600 focus:ring-offset-2',
            enabled ? 'bg-violet-600' : 'bg-slate-300 dark:bg-slate-600'
          )}
          aria-pressed={enabled}
        >
          <span
            className={cn(
              'pointer-events-none block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
              enabled ? 'translate-x-5' : 'translate-x-0.5'
            )}
          />
        </button>
      </div>
      <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <span className="font-medium">Preview:</span>
        <span>{enabled ? currentLabels.previewOn : currentLabels.previewOff}</span>
      </div>
    </div>
  )
}

export { GamificationToggle }
