import { motion } from 'motion/react';
import { X } from 'lucide-react';

export const EvolutionCelebration = ({ stage, onClose }: { stage: any, onClose: () => void }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-6"
    >
      <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-xl" onClick={onClose} />
      
      <motion.div 
        initial={{ scale: 0.8, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0 }}
        className="relative bg-white rounded-[48px] p-12 max-w-lg w-full text-center space-y-8 shadow-2xl border border-white/20"
      >
        <div className="absolute -top-24 left-1/2 -translate-x-1/2">
           <div className="relative">
             <motion.div 
               animate={{ rotate: 360 }}
               transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
               className="absolute inset-0 bg-linear-to-tr from-violet-500 via-sky-400 to-emerald-400 rounded-full blur-3xl opacity-50"
             />
             <div className="relative text-[120px] filter drop-shadow-2xl">
               {stage.emoji}
             </div>
           </div>
        </div>

        <div className="pt-12 space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-4xl font-black italic tracking-tighter text-slate-900 uppercase">EVOLUTION!</h2>
            <p className="text-slate-500 font-medium lowercase tracking-widest text-xs">Your mascot has reached a new form</p>
          </motion.div>

          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', damping: 12, delay: 0.4 }}
            className="bg-slate-50 py-6 rounded-[32px] border border-slate-100"
          >
            <p className="text-3xl font-bold text-violet-600">{stage.label}</p>
          </motion.div>
        </div>

        <button 
          onClick={onClose}
          className="w-full bg-slate-900 text-white py-5 rounded-[24px] font-bold text-lg hover:bg-violet-600 transition-all active:scale-95"
        >
          Continue Adventure
        </button>

        <button 
          onClick={onClose}
          className="absolute top-6 right-6 w-10 h-10 bg-slate-900/10 hover:bg-slate-900/20 rounded-full flex items-center justify-center text-slate-900 transition-all z-50 group"
          aria-label="Close"
        >
          <X className="w-5 h-5 group-hover:scale-110 transition-transform" />
        </button>
      </motion.div>
      
      <div className="fixed inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: -20, 
              rotate: 0,
              opacity: 1
            }}
            animate={{ 
              y: window.innerHeight + 20, 
              rotate: 360,
              opacity: 0
            }}
            transition={{ 
              duration: 2 + Math.random() * 3, 
              repeat: Infinity,
              delay: Math.random() * 2
            }}
            className="absolute text-2xl"
          >
            {['✨', '🔥', '💎', '⭐', '🌈'][Math.floor(Math.random() * 5)]}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};
