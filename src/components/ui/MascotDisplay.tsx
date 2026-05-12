import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EVOLUTION_STAGES, CHARACTERS, MASCOT_COLORS } from '@/features/gamification/constants';

interface MascotDisplayProps {
  xp: number;
  type?: string;
  color?: string;
}

const MascotDisplay = ({ xp, type, color }: MascotDisplayProps) => {
  const stage = [...EVOLUTION_STAGES].reverse().find((s) => xp >= s.minXP) || EVOLUTION_STAGES[0];
  const char = CHARACTERS.find((c) => c.id === type) || CHARACTERS[0];
  const auraColor = color || MASCOT_COLORS[0].value;

  const displayEmoji = xp >= 1500 ? char.emoji : stage.emoji;

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="relative w-48 h-48 bg-white/10 backdrop-blur-2xl rounded-full flex items-center justify-center p-8 group border border-white/20"
    >
      <div
        className={cn(
          'absolute inset-0 bg-linear-to-tr rounded-full animate-pulse group-hover:animate-none opacity-20',
          auraColor
        )}
      />
      <div className="text-8xl select-none filter drop-shadow-2xl">{displayEmoji}</div>
      <div className="absolute -bottom-2 bg-white text-violet-600 px-4 py-1.5 rounded-full text-xs font-bold shadow-lg flex items-center gap-2">
        <Sparkles className="w-3 h-3" />
        {stage.label}
      </div>
    </motion.div>
  );
};

export default MascotDisplay;
