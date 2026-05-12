import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { db } from '@/lib/firebase';
import { LOCALES } from '@/lib/locales';
import { CHARACTERS, MASCOT_COLORS } from '@/features/gamification/constants';

interface OnboardingFlowProps {
  user: any;
  lang: 'en' | 'id';
  onComplete: () => void;
}

export function OnboardingFlow({ user, lang, onComplete }: OnboardingFlowProps) {
  const [step, setStep] = useState(0);
  const [selectedMascot, setSelectedMascot] = useState<string>(CHARACTERS[0].id);
  const [selectedColor, setSelectedColor] = useState<string>(MASCOT_COLORS[0].value);
  const [saving, setSaving] = useState(false);
  const t = LOCALES[lang];
  const tOnb = t.onboarding;

  const handleComplete = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await setDoc(
        doc(db, 'users', user.uid),
        {
          mascotType: selectedMascot,
          mascotColor: selectedColor,
          hasCompletedOnboarding: true,
          role: 'student',
        },
        { merge: true }
      );
      onComplete();
    } catch (err) {
      console.error('Onboarding save failed:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[300] flex items-center justify-center p-6"
    >
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative bg-white rounded-[48px] p-12 max-w-lg w-full text-center space-y-8 shadow-2xl overflow-hidden"
      >
        <div className="flex justify-center gap-2 mb-4">
          {[0, 1, 2, 3].map((i) => (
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
          {step === 0 && (
            <motion.div
              key="welcome"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="space-y-6"
            >
              <div className="text-6xl">✨</div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">{tOnb.title}</h2>
              <p className="text-slate-500 text-lg leading-relaxed">{tOnb.welcome}</p>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="mascot"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">{tOnb.character}</h2>
              <p className="text-slate-500">{tOnb.characterSub}</p>
              <div className="grid grid-cols-2 gap-4">
                {CHARACTERS.map((char) => (
                  <button
                    key={char.id}
                    onClick={() => setSelectedMascot(char.id)}
                    className={cn(
                      'p-6 rounded-3xl border-2 transition-all text-center space-y-2',
                      selectedMascot === char.id
                        ? 'border-violet-600 bg-violet-50 shadow-lg'
                        : 'border-slate-100 hover:border-slate-300'
                    )}
                  >
                    <div className="text-4xl">{char.emoji}</div>
                    <div className="font-bold text-sm">{char.name}</div>
                    <div className="text-xs text-slate-400">{char.description}</div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="color"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">{t.heroColor}</h2>
              <p className="text-slate-500">{tOnb.characterSub}</p>
              <div className="flex justify-center gap-4">
                {MASCOT_COLORS.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setSelectedColor(color.value)}
                    className={cn(
                      'w-14 h-14 rounded-full bg-gradient-to-br transition-all',
                      color.value,
                      selectedColor === color.value
                        ? 'ring-4 ring-violet-600 ring-offset-4 scale-110'
                        : 'hover:scale-105'
                    )}
                    title={color.name}
                  />
                ))}
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl inline-block">
                <div
                  className={cn(
                    'w-20 h-20 mx-auto rounded-full bg-gradient-to-br flex items-center justify-center text-3xl text-white shadow-lg',
                    selectedColor
                  )}
                >
                  {CHARACTERS.find((c) => c.id === selectedMascot)?.emoji}
                </div>
                <p className="mt-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                  {MASCOT_COLORS.find((c) => c.value === selectedColor)?.name}{' '}
                  {CHARACTERS.find((c) => c.id === selectedMascot)?.name}
                </p>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="confirm"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="space-y-6"
            >
              <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 flex items-center justify-center">
                <Check className="w-10 h-10 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {lang === 'en' ? 'Ready to Go!' : 'Siap Petualangan!'}
              </h2>
              <p className="text-slate-500">
                {lang === 'en'
                  ? `You've chosen ${CHARACTERS.find((c) => c.id === selectedMascot)?.name} with a ${MASCOT_COLORS.find((c) => c.value === selectedColor)?.name} aura. Your adventure awaits!`
                  : `Kamu memilih ${CHARACTERS.find((c) => c.id === selectedMascot)?.name} dengan aura ${MASCOT_COLORS.find((c) => c.value === selectedColor)?.name}. Petualanganmu menunggu!`}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-3 pt-4">
          {step > 0 && (
            <button
              onClick={() => setStep(step - 1)}
              className="px-6 py-4 rounded-[24px] font-bold text-slate-500 hover:bg-slate-100 transition-all flex items-center gap-2"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="flex-1 bg-slate-900 text-white py-4 rounded-[24px] font-bold text-lg hover:bg-violet-600 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              {step === 0 ? tOnb.getStarted : 'Next'}
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={handleComplete}
              disabled={saving}
              className="flex-1 bg-violet-600 text-white py-4 rounded-[24px] font-bold text-lg hover:bg-violet-700 transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {saving ? (lang === 'en' ? 'Saving...' : 'Menyimpan...') : tOnb.getStarted}
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
