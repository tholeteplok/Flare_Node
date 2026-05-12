// FLARE Node - Onboarding Tutorial Component
// Sprint 0: Extracted from App.tsx

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Zap, Users, Layout, Shield, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LOCALES } from '@/lib/locales';

interface OnboardingTutorialProps {
  lang: 'en' | 'id';
  onComplete: () => void;
}

export function OnboardingTutorial({ lang, onComplete }: OnboardingTutorialProps) {
  const [step, setStep] = useState(0);
  const t = LOCALES[lang].onboarding;

  const steps = [
    {
      title: t.welcome,
      description: 'You are now part of the most elite learning network in the galaxy.',
      icon: <Sparkles className="w-12 h-12 text-violet-500" />,
      color: 'bg-violet-50',
    },
    {
      title: t.mechanics,
      description: t.mechanicsSub,
      icon: <Zap className="w-12 h-12 text-yellow-500" />,
      color: 'bg-yellow-50',
    },
    {
      title: t.character,
      description: t.characterSub,
      icon: <Users className="w-12 h-12 text-sky-500" />,
      color: 'bg-sky-50',
    },
    {
      title: t.quests,
      description: t.questsSub,
      icon: <Layout className="w-12 h-12 text-emerald-500" />,
      color: 'bg-emerald-50',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[300] flex items-center justify-center p-6"
    >
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onComplete} />
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative bg-white rounded-[48px] p-12 max-w-lg w-full text-center space-y-8 shadow-2xl overflow-hidden"
      >
        <button
          onClick={onComplete}
          className="absolute top-6 right-6 w-10 h-10 bg-slate-900/10 hover:bg-slate-900/20 rounded-full flex items-center justify-center text-slate-900 transition-all z-50 group"
          aria-label="Skip onboarding"
        >
          <X className="w-5 h-5 group-hover:scale-110 transition-transform" />
        </button>
        <div className="flex justify-center gap-2 mb-4">
          {steps.map((_, i) => (
            <div
              key={i}
              className={cn(
                'h-1.5 rounded-full transition-all duration-500',
                i === step ? 'w-8 bg-violet-600' : 'w-1.5 bg-slate-200'
              )}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -20, opacity: 0 }}
            className="space-y-6"
          >
            <div className={cn('inline-flex p-6 rounded-3xl', steps[step].color)}>
              {steps[step].icon}
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                {steps[step].title}
              </h2>
              <p className="text-slate-500 text-lg leading-relaxed">{steps[step].description}</p>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="pt-4">
          {step < steps.length - 1 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="w-full bg-slate-900 text-white py-5 rounded-[24px] font-bold text-lg hover:bg-violet-600 transition-all active:scale-95"
            >
              Next Step
            </button>
          ) : (
            <button
              onClick={onComplete}
              className="w-full bg-violet-600 text-white py-5 rounded-[24px] font-bold text-lg hover:bg-violet-700 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <Shield className="w-5 h-5" />
              {t.getStarted}
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
