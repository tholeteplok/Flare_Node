// FLARE Node - Student Join Guild Component
// Sprint 1: Updated to use guilds collection with invite codes

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Users, Sparkles, Check, Plus } from 'lucide-react';
import { useGuilds, Guild } from '../features/guild-hall/hooks/useGuilds';

interface StudentJoinClassProps {
  user: any;
  onJoined?: (guild: Guild) => void;
}

export const StudentJoinClass: React.FC<StudentJoinClassProps> = ({ user, onJoined }) => {
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const { joinGuild } = useGuilds(user?.uid, 'student');

  const handleJoin = async () => {
    if (!inviteCode.trim() || isJoining) return;

    setIsJoining(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await joinGuild(inviteCode.trim());

      if (result.success) {
        setSuccess(result.message);
        setInviteCode('');
        if (result.guild && onJoined) {
          onJoined(result.guild);
        }
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-violet-50 rounded-xl flex items-center justify-center text-violet-500 shadow-sm border border-violet-100">
          <Plus className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-bold text-slate-900 text-sm">Join a Guild</h4>
          <p className="text-[10px] text-slate-400 font-medium">
            Enter your Guild Master's invite code.
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={inviteCode}
          onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
          placeholder="ENTER CODE"
          maxLength={6}
          className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-xs font-black tracking-[0.2em] focus:ring-2 focus:ring-violet-500 outline-hidden uppercase placeholder:text-slate-300 transition-all"
        />
        <button
          onClick={handleJoin}
          disabled={!inviteCode.trim() || isJoining || inviteCode.length < 6}
          className="bg-slate-900 text-white px-6 py-2 rounded-xl text-xs font-bold hover:bg-violet-600 transition-all disabled:bg-slate-200 shadow-xs flex items-center justify-center min-w-[80px]"
        >
          {isJoining ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : success ? (
            <Check className="w-4 h-4" />
          ) : (
            'Join'
          )}
        </button>
      </div>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[10px] text-rose-500 font-bold bg-rose-50 p-2 rounded-lg border border-rose-100"
        >
          {error}
        </motion.p>
      )}

      {success && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[10px] text-emerald-600 font-bold bg-emerald-50 p-2 rounded-lg border border-emerald-100 flex items-center gap-2"
        >
          <Sparkles className="w-3 h-3" /> {success}
        </motion.p>
      )}
    </div>
  );
};
