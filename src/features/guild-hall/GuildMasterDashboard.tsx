import { useState } from 'react';
import { Copy, Check, Users, Shield } from 'lucide-react';
import { type Guild } from './hooks/useGuilds';
import { LOCALES } from '@/lib/locales';

interface GuildMasterDashboardProps {
  guild: Guild;
  rateLimit: { guildsRemaining: number; questsRemaining: number };
  lang: 'en' | 'id';
}

export const GuildMasterDashboard = ({ guild, rateLimit, lang }: GuildMasterDashboardProps) => {
  const t = LOCALES[lang].dashboard;
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(guild.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = guild.inviteCode;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-white rounded-[32px] p-8 shadow-xs border border-slate-50">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-2xl bg-violet-100 flex items-center justify-center">
          <Shield className="w-5 h-5 text-violet-600" />
        </div>
        <div>
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">
            Guild Master
          </h3>
          <p className="text-xs text-slate-500">Manage your guild</p>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-bold text-slate-900 mb-1">{guild.name}</h2>
        <p className="text-sm text-slate-500">{guild.subject}</p>
      </div>

      <div className="mb-8 p-6 bg-linear-to-br from-violet-50 to-indigo-50 rounded-3xl border border-violet-100">
        <p className="text-[10px] font-black uppercase text-violet-500 tracking-widest mb-3">
          Invite Code
        </p>
        <div className="flex items-center gap-3">
          <span className="text-3xl font-black text-slate-900 tracking-[0.2em] font-mono">
            {guild.inviteCode}
          </span>
          <button
            onClick={handleCopyCode}
            className="p-2 rounded-xl bg-white border border-slate-100 hover:bg-violet-50 hover:border-violet-200 transition-all"
            title="Copy Code"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-500" />
            ) : (
              <Copy className="w-4 h-4 text-slate-400" />
            )}
          </button>
        </div>
        {copied && (
          <p className="text-[10px] text-emerald-500 font-bold mt-2">Copied to clipboard!</p>
        )}
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-slate-400" />
            <span className="text-sm font-bold text-slate-700">Members</span>
          </div>
          <span className="text-sm font-black text-slate-900">
            {guild.memberIds.length}
            <span className="text-slate-400">/30</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 bg-slate-50 rounded-2xl">
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">
            Guilds Left
          </p>
          <p className="text-lg font-black text-slate-900">{rateLimit.guildsRemaining}</p>
        </div>
        <div className="p-4 bg-slate-50 rounded-2xl">
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">
            Quests Today
          </p>
          <p className="text-lg font-black text-slate-900">{rateLimit.questsRemaining}</p>
        </div>
      </div>
    </div>
  );
};
