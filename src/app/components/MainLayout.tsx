import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import type { FirebaseUser } from 'firebase/auth';
import type { UserStats, Quest, SubmissionProgress, HiveMessage, SOSSignal, LeaderboardEntry, Purchase } from '../../app/types';
import type { LocaleStrings } from '../../lib/locales';

interface MainLayoutProps {
  user: FirebaseUser;
  userStats: UserStats | null;
  viewMode: 'teacher' | 'student';
  activeTab: string;
  lang: 'en' | 'id';
  t: LocaleStrings;
  children: React.ReactNode;
  onTabChange: (tab: string) => void;
  onToggleMode: () => void;
  onLogout: () => void;
  onLanguageChange: (lang: 'en' | 'id') => void;
}

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function MainLayout({
  user,
  userStats,
  viewMode,
  activeTab,
  lang,
  t,
  children,
  onTabChange,
  onToggleMode,
  onLogout,
  onLanguageChange,
}: MainLayoutProps) {
  const teacherNavItems = [
    { id: 'home', label: 'Dashboard', icon: 'Layout' },
    { id: 'classroom', label: 'My Classes', icon: 'Users' },
    { id: 'forge', label: 'Forge Quest', icon: 'Sword' },
    { id: 'guide', label: 'Grading', icon: 'ShieldCheck' },
    { id: 'analytics', label: 'Reports', icon: 'BarChart3' },
    { id: 'bank', label: 'Question Bank', icon: 'Database' },
  ];

  const studentNavItems = [
    { id: 'home', label: t.home, icon: 'Home' },
    { id: 'quests', label: t.quests, icon: 'MapIcon' },
    { id: 'hive', label: t.hive, icon: 'MessageSquare' },
    { id: 'vault', label: t.vault, icon: 'Shield' },
    { id: 'hall', label: t.fame, icon: 'Trophy' },
    { id: 'avatar', label: t.avatar, icon: 'Users' },
  ];

  const navItems = viewMode === 'teacher' ? teacherNavItems : studentNavItems;

  return (
    <div className="min-h-screen bg-[#F4F7FE] text-slate-900 font-sans pb-20 md:pb-0">
      {/* Sidebar - Desktop */}
      <nav className={cn(
        "fixed left-0 top-0 bottom-0 w-20 md:w-64 border-r hidden md:flex flex-col p-4 z-50 transition-all",
        viewMode === 'teacher' ? "bg-white border-slate-200 shadow-xs" : "bg-white border-slate-100"
      )}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-2 mb-10 h-12">
          <div className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg text-white transition-all",
            viewMode === 'teacher' ? "bg-slate-900" : "bg-linear-to-br from-violet-500 to-sky-400"
          )}>
            <span className="text-lg">{viewMode === 'teacher' ? '📐' : '✨'}</span>
          </div>
          <div>
            <span className="font-bold text-xl tracking-tight hidden md:block">FLARE Node</span>
            {viewMode === 'teacher' && <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest hidden md:block">Teacher Portal</span>}
          </div>
        </div>

        {/* Language Toggle */}
        <div className="px-4 py-3 border-b border-slate-50 mb-6">
          <div className="flex bg-slate-50 rounded-xl p-1 gap-1">
            <button 
              onClick={() => onLanguageChange('en')}
              className={cn(
                "flex-1 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all",
                lang === 'en' ? "bg-white text-violet-600 shadow-xs" : "text-slate-400 hover:text-slate-600"
              )}
            >
              EN
            </button>
            <button 
              onClick={() => onLanguageChange('id')}
              className={cn(
                "flex-1 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all",
                lang === 'id' ? "bg-white text-violet-600 shadow-xs" : "text-slate-400 hover:text-slate-600"
              )}
            >
              ID
            </button>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-3 rounded-2xl transition-all group",
                activeTab === item.id 
                  ? viewMode === 'teacher' ? "bg-slate-900 text-white shadow-xl" : "bg-violet-50 text-violet-600 shadow-xs"
                  : "text-slate-500 hover:bg-slate-50 active:scale-95"
              )}
            >
              <span className={cn(
                "w-5 h-5",
                activeTab === item.id 
                  ? viewMode === 'teacher' ? "text-white" : "text-violet-600" 
                  : "text-slate-400 group-hover:text-slate-600"
              )}>
                {/* Icon placeholder - will be replaced with actual icons */}
                📍
              </span>
              <span className="font-medium text-sm hidden md:block">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Logout */}
        <button 
          onClick={onLogout}
          className="flex items-center gap-3 px-3 py-3 rounded-2xl text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all mt-auto"
        >
          <span>🚪</span>
          <span className="font-medium text-sm hidden md:block">{t.exit}</span>
        </button>
      </nav>

      {/* Header */}
      <header className="md:ml-64 bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Mobile back button */}
          {activeTab !== 'home' && (
            <button 
              onClick={() => onTabChange('home')}
              className="p-2 hover:bg-slate-50 rounded-xl transition-colors md:hidden"
            >
              ←
            </button>
          )}
          
          {/* Mobile logo */}
          <div className="md:hidden flex items-center gap-2">
            <div className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center text-white shadow-md",
              viewMode === 'teacher' ? "bg-slate-900" : "bg-linear-to-br from-violet-500 to-sky-400"
            )}>
              ✨
            </div>
            <span className="font-bold tracking-tight">FLARE</span>
          </div>
        </div>

        <div className="flex items-center gap-4 md:gap-6 ml-auto">
          {/* Mode toggle for teachers */}
          {userStats?.role === 'guide' && (
            <button 
              onClick={onToggleMode}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all shadow-sm border",
                viewMode === 'teacher' 
                  ? "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100" 
                  : "bg-violet-600 text-white border-violet-500 hover:bg-violet-700 hover:scale-105"
              )}
            >
              ⚡
              <span className="hidden sm:inline">{viewMode === 'teacher' ? "Teacher Mode" : "Student Mode"}</span>
              <span className="sm:hidden">{viewMode === 'teacher' ? "TCH" : "STU"}</span>
            </button>
          )}

          {/* Coins display for students */}
          {viewMode === 'student' && (
            <div className="flex items-center gap-2 bg-amber-100 text-amber-700 px-3 py-1.5 rounded-full font-mono text-xs font-bold shadow-xs">
              🪙 {userStats?.goldCoins || 0}
            </div>
          )}

          {/* User profile */}
          <button 
            onClick={() => onTabChange('avatar')}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold leading-none">{user.displayName}</p>
              <p className="text-[10px] text-slate-400 font-mono tracking-tighter uppercase">{viewMode} Mode</p>
            </div>
            <img src={user.photoURL || ''} alt="" className="w-9 h-9 rounded-full border-2 border-white shadow-md ring-1 ring-slate-100" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="md:ml-64 p-6 max-w-7xl mx-auto min-h-[calc(100vh-80px)]">
        <AnimatePresence mode="wait">
          {children}
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-slate-100 flex items-center justify-around p-3 pb-8 z-50">
        {(viewMode === 'teacher' ? [
          { id: 'home', icon: '🏠' },
          { id: 'forge', icon: '⚔️' },
          { id: 'guide', icon: '🛡️' },
          { id: 'hive', icon: '💬' },
          { id: 'sos', icon: '❓' },
        ] : [
          { id: 'home', icon: '🏠' },
          { id: 'quests', icon: '🗺️' },
          { id: 'hive', icon: '💬' },
          { id: 'vault', icon: '🛡️' },
          { id: 'hall', icon: '🏆' },
        ]).map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={cn(
              "p-3 rounded-2xl transition-all",
              activeTab === item.id ? "bg-violet-600 text-white shadow-lg -translate-y-2" : "text-slate-400"
            )}
          >
            <span className="text-xl">{item.icon}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
