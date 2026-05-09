import { Edit3, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ForgeHomeProps {
  user: any
  lang: 'en' | 'id'
  t: any
  onManualForge: () => void
  onAIForge: () => void
}

export function ForgeHome({ user, lang, t, onManualForge, onAIForge }: ForgeHomeProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-8 text-center">
          {t('forge.home.title')}
        </h1>
        <p className="text-slate-300 text-center mb-12">
          {t('forge.home.subtitle')}
        </p>
        
        <div className="grid md:grid-cols-2 gap-6">
          <button
            onClick={onManualForge}
            className="group relative overflow-hidden rounded-[40px] bg-white p-8 text-left transition-all hover:shadow-2xl hover:scale-[1.02]"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-50 to-indigo-50 opacity-0 transition-opacity group-hover:opacity-100" />
            <div className="relative z-10">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                <Edit3 size={24} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                {t('forge.home.manual.title')}
              </h2>
              <p className="text-slate-600">
                {t('forge.home.manual.description')}
              </p>
            </div>
          </button>

          <button
            onClick={onAIForge}
            className="group relative overflow-hidden rounded-[40px] bg-white p-8 text-left transition-all hover:shadow-2xl hover:scale-[1.02]"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-50 to-pink-50 opacity-0 transition-opacity group-hover:opacity-100" />
            <div className="relative z-10">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-purple-600">
                <Sparkles size={24} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                {t('forge.home.ai.title')}
              </h2>
              <p className="text-slate-600">
                {t('forge.home.ai.description')}
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
