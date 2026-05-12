import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home,
  Map as MapIcon,
  Users,
  Shield,
  Trophy,
  Coins,
  MessageSquare,
  LogOut,
  ChevronRight,
  Sparkles,
  Sword,
  Target,
  Send,
  Timer,
  BookOpen,
  Zap,
  Layout,
  Clock,
  ArrowRight,
  ShieldCheck,
  X,
  ChevronLeft,
  Check,
  HelpCircle,
  Edit3,
  BarChart3,
  Database,
  Save,
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import {
  collection,
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  addDoc,
  runTransaction,
} from 'firebase/firestore';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';

import { LOCALES } from './lib/locales';
import { db as firebaseDb, auth } from './lib/firebase';
import { OperationType, handleFirestoreError } from './lib/errors';
import {
  RANKS,
  EVOLUTION_STAGES,
  SFX,
  playSound,
  VAULT_ITEMS,
  CHARACTERS,
  MASCOT_COLORS,
} from './features/gamification/constants';
import { MOCK_QUESTS } from './lib/mockQuests';
import { calculateQuestXP } from './features/gamification/constants/xpFormula';
import { useUserStats } from './hooks/useUserStats';
import { useHiveChat } from './hooks/useHiveChat';
import { useQuests } from './hooks/useQuests';
import { useSubmissions } from './hooks/useSubmissions';
import { useSosSignals } from './hooks/useSosSignals';
import { QuestForgeEditor } from './components/QuestForgeEditor';
import { TeacherClassroom } from './components/TeacherClassroom';
import { StudentDashboard } from './components/StudentDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import MascotDisplay from './components/ui/MascotDisplay';
import { QuestCountdown } from './components/ui/QuestCountdown';
import { XPProgress } from './components/ui/XPProgressBar';
import { EvolutionCelebration } from './components/ui/EvolutionCelebration';
import { OnboardingTutorial } from './components/ui/OnboardingTutorial';
import { QuestWorkspace } from './features/guild-hall/QuestWorkspace';
import { QuestDetailModal } from './features/guild-hall/QuestDetailModal';

// Re-export firebase instances
const db = firebaseDb;

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- CONSTANTS ---

// --- COMPONENTS ---

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [lang, setLang] = useState<'en' | 'id'>('en');
  const [viewMode, setViewMode] = useState<'teacher' | 'student'>('student');
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error' | 'info';
  } | null>(null);
  const [activeQuestId, setActiveQuestId] = useState<string | null>(null);

  const t = LOCALES[lang];

  // Custom Hooks
  const {
    userStats,
    leaderboard,
    purchases,
    showEvolutionCelebration,
    evolvedStage,
    setShowEvolutionCelebration,
    fetchLeaderboard,
  } = useUserStats(user, lang);

  const { messages, newMessage, setNewMessage, handleSendMessage } = useHiveChat(
    user,
    playSound,
    SFX.MESSAGE
  );

  const {
    allQuests,
    forgedQuest,
    setForgedQuest,
    editingQuestId,
    setEditingQuestId,
    isForging,
    forgeMaterial,
    setForgeMaterial,
    forgeImage,
    setForgeImage,
    generateQuestWithAI,
    publishForgedQuest,
    saveDraftQuest,
    handleEditQuest,
    handleManualForge,
  } = useQuests(user, lang, t, playSound, SFX, setToast, MOCK_QUESTS);

  const { submissions, userHistory, progressMap } = useSubmissions(user, activeTab);
  const { sosSignals, resolveSos } = useSosSignals(userStats?.role || null);

  const [gradingSub, setGradingSub] = useState<any>(null);
  const [selectedQuest, setSelectedQuest] = useState<any>(null);
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleLanguageChange = async (newLang: 'en' | 'id') => {
    setLang(newLang);
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid), { language: newLang });
      } catch (err) {
        console.error('Failed to persist language preference:', err);
      }
    }
  };

  const subjects = ['All', ...new Set(allQuests.map((q) => q.subject))];
  const filteredQuests = (
    viewMode === 'teacher'
      ? allQuests
      : allQuests.filter((q) => !q.status || q.status === 'published')
  ).filter((q) => selectedSubject === 'All' || q.subject === selectedSubject);

  useEffect(() => {
    if (activeTab === 'hall' && user) {
      const unsubscribe = fetchLeaderboard();
      return () => unsubscribe();
    }
  }, [activeTab, user]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userSnap = await getDoc(userDocRef);
          if (userSnap.exists()) {
            const userData = userSnap.data();
            if (userData?.language) {
              setLang(userData.language as 'en' | 'id');
            }
            if (userData?.role === 'guide') {
              setViewMode('teacher');
            } else {
              setViewMode('student');
            }
          }
        } catch (err) {
          console.error('Error fetching user data in auth state change:', err);
          handleFirestoreError(err, OperationType.GET, `users/${user?.uid || 'unknown'}`);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed', error);
    }
  };

  const handleStartQuest = async (quest: any) => {
    if (!user || !quest) return;

    setActiveQuestId(quest.id);
    setToast({
      message: lang === 'en' ? `Starting ${quest.title}...` : `Memulai ${quest.title}...`,
      type: 'info',
    });

    const submissionId = user.uid;
    const submissionRef = doc(db, 'quests', quest.id, 'submissions', submissionId);

    try {
      await setDoc(
        submissionRef,
        {
          questId: quest.id,
          questTitle: quest.title,
          userId: user.uid,
          userDisplayName: user.displayName,
          userPhoto: user.photoURL,
          content: `I have started the ${quest.title}!`,
          status: 'in-progress',
          submittedAt: serverTimestamp(),
        },
        { merge: true }
      );
      playSound(SFX.SUCCESS);
      setToast({
        message:
          lang === 'en'
            ? 'Quest started! Check the Hive for instructions.'
            : 'Petualangan dimulai! Cek Hive untuk instruksi.',
        type: 'success',
      });
    } catch (err) {
      console.error('Start quest error:', err);
      setToast({
        message: lang === 'en' ? 'Failed to start quest.' : 'Gagal memulai petualangan.',
        type: 'error',
      });
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `quests/${quest.id}/submissions/${submissionId}`
      );
    }
  };

  const handleQuitQuest = () => {
    setActiveQuestId(null);
    setToast({
      message: lang === 'en' ? 'Quest abandoned.' : 'Petualangan dibatalkan.',
      type: 'info',
    });
    playSound(SFX.CLICK);
  };

  const handleCompleteQuest = async () => {
    if (!user || !activeQuestId) return;
    const quest = allQuests.find((q) => q.id === activeQuestId);
    if (!quest) return;

    const submissionId = user.uid;
    const submissionRef = doc(db, 'quests', activeQuestId, 'submissions', submissionId);
    const statsRef = doc(db, 'users', user.uid, 'stats', 'current');

    try {
      await setDoc(
        submissionRef,
        {
          status: 'submitted',
          completedAt: serverTimestamp(),
        },
        { merge: true }
      );

      await runTransaction(db, async (transaction) => {
        const statsSnap = await transaction.get(statsRef);
        if (!statsSnap.exists()) return;
        const stats = statsSnap.data();
        transaction.update(statsRef, {
          currentPoints: (stats.currentPoints || 0) + quest.xp,
          goldCoins: (stats.goldCoins || 0) + quest.coins,
          totalQuestsDone: (stats.totalQuestsDone || 0) + 1,
          updatedAt: new Date().toISOString(),
        });
      });

      setToast({
        message:
          lang === 'en'
            ? 'Quest Completed! You earned rewards.'
            : 'Petualangan Selesai! Kamu menerima hadiah.',
        type: 'success',
      });
      playSound(SFX.SUCCESS);
      setActiveQuestId(null);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `quests/${activeQuestId}/submissions/${submissionId}`
      );
    }
  };

  const handleGradeSubmission = async (submission: any, score: number, feedback: string) => {
    if (!user) return;

    const { xpEarned, coinsEarned } = calculateQuestXP(score);

    try {
      // 1. Update submission
      const subRef = doc(db, 'quests', submission.questId, 'submissions', submission.userId);
      await setDoc(
        subRef,
        {
          ...submission,
          score,
          feedback,
          xpEarned,
          coinsEarned,
          status: 'graded',
          gradedAt: serverTimestamp(),
          gradedBy: user.displayName,
        },
        { merge: true }
      );

      // 2. Update Student Stats (Atomic update)
      const studentStatsRef = doc(db, 'users', submission.userId, 'stats', 'current');
      const studentStatsSnap = await getDoc(studentStatsRef);
      if (studentStatsSnap.exists()) {
        const stats = studentStatsSnap.data();
        const newPoints = (stats.currentPoints || 0) + xpEarned;

        const newRank =
          Object.entries(RANKS)
            .reverse()
            .find(([_, r]) => newPoints >= r.threshold)?.[0] || 'COAL';
        const newStage =
          [...EVOLUTION_STAGES].reverse().find((s) => newPoints >= s.minXP)?.id || 'egg';

        await setDoc(
          studentStatsRef,
          {
            ...stats,
            currentPoints: newPoints,
            currentRank: newRank,
            evolutionStage: newStage,
            goldCoins: (stats.goldCoins || 0) + coinsEarned,
            totalQuestsDone: (stats.totalQuestsDone || 0) + 1,
            perfectScores: (stats.perfectScores || 0) + (score === 100 ? 1 : 0),
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
      }

      playSound(SFX.COIN);
      setGradingSub(null);
      setToast({
        message: lang === 'en' ? 'Submission graded successfully!' : 'Penilaian berhasil!',
        type: 'success',
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${submission.userId}/stats/current`);
    }
  };

  const handleCallForBackup = async (quest: any) => {
    if (!user) return;

    try {
      // 1. Send to The Hive
      await addDoc(collection(db, 'squads', 'global', 'hive'), {
        text: `🚨 SOS! I need help with "${quest.title}" (${quest.subject})! Can any Guide or Explorer assist me?`,
        userId: user.uid,
        userDisplayName: user.displayName,
        createdAt: serverTimestamp(),
        userPhoto: user.photoURL,
        isBackupRequest: true,
        questId: quest.id,
      });

      // 2. Send to SOS Signals for Teacher tracking
      await addDoc(collection(db, 'sosSignals'), {
        userId: user.uid,
        userDisplayName: user.displayName,
        userPhoto: user.photoURL,
        questId: quest.id,
        questTitle: quest.title,
        subject: quest.subject,
        message: `Needs help with "${quest.title}"`,
        status: 'pending',
        createdAt: serverTimestamp(),
      });

      setToast({ message: t.backupSent, type: 'success' });
    } catch (err) {
      console.error('SOS failed:', err);
      handleFirestoreError(err, OperationType.CREATE, 'sosSignals');
    }
  };

  const handleBuyItem = async (item: any) => {
    if (!user || !userStats || !item) return;
    if ((userStats.goldCoins || 0) < item.price) {
      setToast({ message: t.insufficientFunds, type: 'error' });
      return;
    }

    try {
      const purchaseRef = doc(db, 'users', user.uid, 'purchases', item.id);
      await setDoc(purchaseRef, {
        itemId: item.id,
        itemName: item.name,
        itemType: item.type,
        emoji: item.emoji,
        purchasedAt: serverTimestamp(),
        isEquipped: false,
      });

      const statsRef = doc(db, 'users', user.uid, 'stats', 'current');
      await setDoc(
        statsRef,
        {
          ...userStats,
          goldCoins: userStats.goldCoins - item.price,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );

      playSound(SFX.PURCHASE);
      setToast({ message: `Successfully purchased ${item.name}!`, type: 'success' });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/purchases/${item.id}`);
    }
  };

  const handleEquipItem = async (purchase: any) => {
    if (!user || !purchase) return;
    try {
      const purchaseRef = doc(db, 'users', user.uid, 'purchases', purchase.itemId);
      await setDoc(
        purchaseRef,
        {
          ...purchase,
          isEquipped: !purchase.isEquipped,
        },
        { merge: true }
      );
      playSound(SFX.EQUIP);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `users/${user.uid}/purchases/${purchase.itemId}`
      );
    }
  };

  const handleUpdateCharacter = async (type: string, color: string) => {
    if (!user) return;
    try {
      const statsRef = doc(db, 'users', user.uid, 'stats', 'current');
      await setDoc(
        statsRef,
        {
          characterType: type,
          characterColor: color,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      setToast({ message: t.heroSet, type: 'success' });
      playSound(SFX.SUCCESS);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/stats/current`);
    }
  };

  const handleToggleRole = async () => {
    if (!user) return;
    const newRole = userStats?.role === 'guide' ? 'student' : 'guide';
    try {
      const statsRef = doc(db, 'users', user.uid, 'stats', 'current');
      await setDoc(
        statsRef,
        {
          role: newRole,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      setToast({ message: `Role switched to ${newRole}`, type: 'success' });
      playSound(SFX.SUCCESS);
      setActiveTab('home');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/stats/current`);
    }
  };

  const handleCompleteOnboarding = async () => {
    console.log('handleCompleteOnboarding triggered');
    if (!user) return;
    try {
      const statsRef = doc(db, 'users', user.uid, 'stats', 'current');
      await updateDoc(statsRef, {
        hasCompletedOnboarding: true,
        updatedAt: new Date().toISOString(),
      });
      setToast({ message: t.welcome + '! Adventure begins.', type: 'success' });
      playSound(SFX.SUCCESS);
    } catch (err) {
      console.error('Onboarding completion failed:', err);
      // Fallback to setDoc with merge if doc doesn't exist (though it should)
      try {
        const statsRef = doc(db, 'users', user.uid, 'stats', 'current');
        await setDoc(
          statsRef,
          {
            hasCompletedOnboarding: true,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
        setToast({ message: t.welcome + '! Adventure begins.', type: 'success' });
        playSound(SFX.SUCCESS);
      } catch (err2) {
        console.error('Onboarding fallback failed:', err2);
        setToast({ message: 'Failed to save progress. Please try again.', type: 'error' });
        handleFirestoreError(err2, OperationType.UPDATE, `users/${user.uid}/stats/current`);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout failed', error);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#F4F7FE]">
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-16 h-16 bg-linear-to-br from-violet-500 to-sky-400 rounded-2xl shadow-xl flex items-center justify-center text-white">
            <Sparkles className="w-8 h-8" />
          </div>
          <span className="text-slate-500 font-medium tracking-tight">{t.loading}</span>
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F4F7FE] flex flex-col items-center justify-center p-6 text-center">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="max-w-md w-full"
        >
          <div className="w-24 h-24 bg-linear-to-br from-violet-500 to-sky-400 rounded-3xl shadow-2xl mx-auto mb-8 flex items-center justify-center text-white">
            <Sparkles className="w-12 h-12" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-4 tracking-tighter">FLARE Node</h1>
          <p className="text-slate-500 mb-8 leading-relaxed">{t.tagline}</p>

          <div className="bg-white rounded-3xl p-2 mb-8 flex gap-2 shadow-xs border border-slate-100">
            <button
              onClick={() => setLang('en')}
              className={cn(
                'flex-1 py-3 rounded-2xl text-sm font-bold transition-all',
                lang === 'en'
                  ? 'bg-violet-600 text-white shadow-lg'
                  : 'text-slate-400 hover:bg-slate-50'
              )}
            >
              🇺🇸 English
            </button>
            <button
              onClick={() => setLang('id')}
              className={cn(
                'flex-1 py-3 rounded-2xl text-sm font-bold transition-all',
                lang === 'id'
                  ? 'bg-violet-600 text-white shadow-lg'
                  : 'text-slate-400 hover:bg-slate-50'
              )}
            >
              🇮🇩 Indonesia
            </button>
          </div>

          <button
            onClick={handleLogin}
            className="w-full bg-slate-900 text-white rounded-full py-4 font-semibold shadow-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
          >
            {t.start}
            <ChevronRight className="w-5 h-5" />
          </button>
        </motion.div>
      </div>
    );
  }

  const handleToggleMode = () => {
    const newMode = viewMode === 'teacher' ? 'student' : 'teacher';
    setViewMode(newMode);
    setActiveTab('home');
    setToast({
      message: newMode === 'teacher' ? 'Switched to Teacher Mode' : 'Switched to Student Mode',
      type: 'info',
    });
    playSound(SFX.CLICK);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FE] text-slate-900 font-sans pb-20 md:pb-0">
      {/* Sidebar - Desktop */}
      <nav
        className={cn(
          'fixed left-0 top-0 bottom-0 w-20 md:w-64 border-r hidden md:flex flex-col p-4 z-50 transition-all',
          viewMode === 'teacher'
            ? 'bg-white border-slate-200 shadow-xs'
            : 'bg-white border-slate-100'
        )}
      >
        <div className="flex items-center gap-3 px-2 mb-10 h-12">
          <div
            className={cn(
              'w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg text-white transition-all',
              viewMode === 'teacher' ? 'bg-slate-900' : 'bg-linear-to-br from-violet-500 to-sky-400'
            )}
          >
            {viewMode === 'teacher' ? (
              <Layout className="w-5 h-5" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
          </div>
          <div>
            <span className="font-bold text-xl tracking-tight hidden md:block">FLARE Node</span>
            {viewMode === 'teacher' && (
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest hidden md:block">
                Teacher Portal
              </span>
            )}
          </div>
        </div>

        <div className="px-4 py-3 border-b border-slate-50 mb-6">
          <div className="flex bg-slate-50 rounded-xl p-1 gap-1">
            <button
              onClick={() => handleLanguageChange('en')}
              className={cn(
                'flex-1 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all',
                lang === 'en'
                  ? 'bg-white text-violet-600 shadow-xs'
                  : 'text-slate-400 hover:text-slate-600'
              )}
            >
              EN
            </button>
            <button
              onClick={() => handleLanguageChange('id')}
              className={cn(
                'flex-1 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all',
                lang === 'id'
                  ? 'bg-white text-violet-600 shadow-xs'
                  : 'text-slate-400 hover:text-slate-600'
              )}
            >
              ID
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-1">
          {(viewMode === 'teacher'
            ? [
                { id: 'home', label: 'Dashboard', icon: Layout },
                { id: 'classroom', label: 'My Classes', icon: Users },
                { id: 'forge', label: 'Forge Quest', icon: Sword },
                { id: 'guide', label: 'Grading', icon: ShieldCheck },
                { id: 'analytics', label: 'Reports', icon: BarChart3 },
                { id: 'bank', label: 'Question Bank', icon: Database },
              ]
            : [
                { id: 'home', label: t.home, icon: Home },
                { id: 'quests', label: t.quests, icon: MapIcon },
                { id: 'hive', label: t.hive, icon: MessageSquare },
                { id: 'vault', label: t.vault, icon: Shield },
                { id: 'hall', label: t.fame, icon: Trophy },
                { id: 'avatar', label: t.avatar, icon: Users },
              ]
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-3 rounded-2xl transition-all group',
                activeTab === item.id
                  ? viewMode === 'teacher'
                    ? 'bg-slate-900 text-white shadow-xl'
                    : 'bg-violet-50 text-violet-600 shadow-xs'
                  : 'text-slate-500 hover:bg-slate-50 active:scale-95'
              )}
            >
              <item.icon
                className={cn(
                  'w-5 h-5',
                  activeTab === item.id
                    ? viewMode === 'teacher'
                      ? 'text-white'
                      : 'text-violet-600'
                    : 'text-slate-400 group-hover:text-slate-600'
                )}
              />
              <span className="font-medium text-sm hidden md:block">{item.label}</span>
            </button>
          ))}
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-3 rounded-2xl text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all mt-auto"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium text-sm hidden md:block">{t.exit}</span>
        </button>
      </nav>

      {/* Header */}
      <header className="md:ml-64 bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {activeTab !== 'home' && (
            <button
              onClick={() => setActiveTab('home')}
              className="p-2 hover:bg-slate-50 rounded-xl transition-colors md:hidden"
            >
              <ChevronLeft className="w-5 h-5 text-slate-400" />
            </button>
          )}
          <div className="md:hidden flex items-center gap-2">
            <div
              className={cn(
                'w-8 h-8 rounded-lg flex items-center justify-center text-white shadow-md',
                viewMode === 'teacher'
                  ? 'bg-slate-900'
                  : 'bg-linear-to-br from-violet-500 to-sky-400'
              )}
            >
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-bold tracking-tight">FLARE</span>
          </div>
        </div>

        <div className="flex items-center gap-4 md:gap-6 ml-auto">
          {userStats?.role === 'guide' && (
            <button
              onClick={handleToggleMode}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all shadow-sm border',
                viewMode === 'teacher'
                  ? 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  : 'bg-violet-600 text-white border-violet-500 hover:bg-violet-700 hover:scale-105'
              )}
            >
              <Zap className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {viewMode === 'teacher' ? 'Teacher Mode' : 'Student Mode'}
              </span>
              <span className="sm:hidden">{viewMode === 'teacher' ? 'TCH' : 'STU'}</span>
            </button>
          )}

          {viewMode === 'student' && (
            <div className="flex items-center gap-2 bg-amber-100 text-amber-700 px-3 py-1.5 rounded-full font-mono text-xs font-bold shadow-xs">
              <Coins className="w-3.5 h-3.5" />
              {userStats?.goldCoins || 0}
            </div>
          )}

          <button
            onClick={() => setActiveTab('avatar')}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold leading-none">{user.displayName}</p>
              <p className="text-[10px] text-slate-400 font-mono tracking-tighter uppercase">
                {viewMode} Mode
              </p>
            </div>
            <img
              src={user.photoURL || ''}
              alt=""
              className="w-9 h-9 rounded-full border-2 border-white shadow-md ring-1 ring-slate-100"
            />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="md:ml-64 p-6 max-w-7xl mx-auto min-h-[calc(100vh-80px)]">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              {viewMode === 'teacher' ? (
                <TeacherDashboard
                  user={user}
                  t={t}
                  stats={{
                    totalStudents: 32,
                    activeQuests: allQuests.filter((q) => q.createdBy === user.uid).length,
                    pendingGrades: submissions.filter((s) => s.status === 'submitted').length,
                    avgScore: '84%',
                  }}
                  submissions={submissions}
                  sosSignals={sosSignals}
                  resolveSos={(id: string) => resolveSos(id, user.uid)}
                  messages={messages}
                  setActiveTab={setActiveTab}
                  setGradingSub={setGradingSub}
                />
              ) : (
                <StudentDashboard
                  user={user}
                  userStats={userStats}
                  t={t}
                  lang={lang}
                  activeQuests={allQuests.slice(0, 4)}
                  progressMap={progressMap}
                  MascotDisplay={MascotDisplay}
                  XPProgress={XPProgress}
                  onJoinClass={() => setActiveTab('classroom')}
                  onStartQuest={handleStartQuest}
                />
              )}
            </motion.div>
          )}

          {activeTab === 'classroom' && (
            <motion.div
              key="classroom"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <TeacherClassroom user={user} />
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                  Reports & Analytics
                </h2>
                <p className="text-slate-500 mt-1">
                  Insights into student performance and engagement metrics.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {[
                  {
                    label: 'Avg Completion Rate',
                    value: '74%',
                    sub: '+5% from last week',
                    color: 'text-sky-600',
                    icon: Target,
                  },
                  {
                    label: 'Top Subject',
                    value: 'Mathematics',
                    sub: 'Highest engagement',
                    color: 'text-violet-600',
                    icon: BookOpen,
                  },
                  {
                    label: 'Active SOS Today',
                    value: '3',
                    sub: 'Needs attention',
                    color: 'text-rose-600',
                    icon: HelpCircle,
                  },
                ].map((card, i) => (
                  <div
                    key={i}
                    className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                        <card.icon className="w-6 h-6" />
                      </div>
                    </div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      {card.label}
                    </p>
                    <p className={cn('text-3xl font-bold my-1', card.color)}>{card.value}</p>
                    <p className="text-xs text-slate-400">{card.sub}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-[32px] border border-slate-200 p-8 shadow-xs">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="font-bold text-lg">Class Performance Comparison</h3>
                  <div className="flex gap-2 text-[10px] font-bold uppercase tracking-widest">
                    <button className="px-3 py-1 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
                      Daily
                    </button>
                    <button className="px-3 py-1 bg-slate-900 text-white rounded-lg transition-colors font-mono ring-1 ring-slate-800 shadow-md">
                      Weekly
                    </button>
                  </div>
                </div>
                <div className="h-64 border-b border-l border-slate-100 flex items-end justify-around pb-4 relative">
                  {[65, 45, 80, 55, 90].map((height, i) => (
                    <div
                      key={i}
                      className="w-12 bg-linear-to-t from-violet-600 to-sky-400 rounded-t-xl group relative"
                      style={{ height: `${height}%` }}
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                        {height}%
                      </div>
                      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">
                        Class {i + 1}
                      </div>
                    </div>
                  ))}
                  <div className="absolute top-1/4 left-0 right-0 h-px bg-slate-50 border-dashed" />
                  <div className="absolute top-2/4 left-0 right-0 h-px bg-slate-50 border-dashed" />
                  <div className="absolute top-3/4 left-0 right-0 h-px bg-slate-50 border-dashed" />
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'bank' && (
            <motion.div
              key="bank"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                    Question Bank
                  </h2>
                  <p className="text-slate-500 mt-1">Manage and assign quests you've created.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      handleManualForge();
                      setActiveTab('forge');
                    }}
                    className="bg-white border border-slate-200 px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center gap-2"
                  >
                    Manual Creation
                  </button>
                  <button
                    onClick={() => setActiveTab('forge')}
                    className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-violet-600 transition-all shadow-lg"
                  >
                    <Sparkles className="w-5 h-5" /> Forge with AI
                  </button>
                </div>
              </header>

              <div className="bg-white rounded-[32px] border border-slate-200 overflow-hidden shadow-xs">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex gap-4">
                  <input
                    type="text"
                    placeholder="Search quests..."
                    className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-violet-500 outline-hidden tracking-tight"
                  />
                  <select className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-violet-500 outline-hidden font-bold text-slate-600">
                    <option>All Subjects</option>
                    <option>Mathematics</option>
                    <option>Physics</option>
                    <option>Biology</option>
                  </select>
                </div>
                <div className="divide-y divide-slate-100">
                  {allQuests
                    .filter((q) => q.createdBy === user.uid || !q.createdBy)
                    .map((q) => (
                      <div
                        key={q.id}
                        className="p-6 hover:bg-slate-50/50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 group"
                      >
                        <div className="flex items-center gap-6">
                          <div className="w-16 h-16 bg-slate-50 rounded-[20px] flex items-center justify-center shrink-0 border border-slate-100 text-slate-300 group-hover:text-violet-500 group-hover:bg-violet-50 transition-all">
                            <BookOpen className="w-8 h-8" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-bold text-slate-900 text-lg">{q.title}</h4>
                              <span
                                className={cn(
                                  'text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest',
                                  q.difficulty === 'Hard'
                                    ? 'bg-rose-50 text-rose-500'
                                    : 'bg-green-50 text-green-500'
                                )}
                              >
                                {q.difficulty}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-slate-400 font-medium">
                              <span className="flex items-center gap-1">
                                <Target className="w-3.5 h-3.5" /> {q.subject}
                              </span>
                              <span className="flex items-center gap-1">
                                <Sparkles className="w-3.5 h-3.5" /> {q.xp} XP
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" /> {q.estimatedTime}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <button className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-200 transition-all uppercase tracking-widest">
                            Assign
                          </button>
                          <button
                            onClick={() => handleEditQuest(q, setActiveTab)}
                            className="p-3 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-2xl transition-all"
                            title="Edit Quest"
                          >
                            <Edit3 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'sos' && (
            <motion.div
              key="sos"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div>
                <h2 className="text-3xl font-bold tracking-tight">{t.sos}</h2>
                <p className="text-slate-500">{t.sosSub}</p>
              </div>

              <div className="grid gap-6">
                {messages.filter((m) => m.isBackupRequest).length > 0 ? (
                  messages
                    .filter((m) => m.isBackupRequest)
                    .map((msg) => (
                      <div
                        key={msg.id}
                        className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm flex flex-col md:flex-row gap-6 items-start md:items-center"
                      >
                        <img
                          src={msg.userPhoto}
                          className="w-16 h-16 rounded-3xl bg-slate-50 shadow-xs flex-shrink-0"
                        />
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-3">
                            <h4 className="font-bold text-xl text-slate-900">
                              {msg.userDisplayName}
                            </h4>
                            <span className="px-3 py-1 bg-rose-50 text-rose-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-rose-100">
                              Backup Required
                            </span>
                          </div>
                          <p className="text-slate-600 italic">"{msg.text}"</p>
                          <p className="text-[10px] text-slate-400 font-mono">
                            Sent: {msg.createdAt?.toDate().toLocaleString()}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setNewMessage(
                              `@${msg.userDisplayName.split(' ')[0]} I'm coming to help! `
                            );
                            setActiveTab('hive');
                          }}
                          className="bg-slate-900 text-white px-8 py-4 rounded-full font-bold hover:bg-violet-600 transition-all shadow-xl flex items-center gap-2 whitespace-nowrap"
                        >
                          <MessageSquare className="w-5 h-5" /> {t.joinHive}
                        </button>
                      </div>
                    ))
                ) : (
                  <div className="bg-white/50 border border-dashed border-slate-200 rounded-[40px] p-20 text-center space-y-4">
                    <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto">
                      <Check className="w-10 h-10 text-emerald-400" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">All Clear!</h4>
                      <p className="text-slate-400">No active SOS calls from your students.</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'quests' && (
            <motion.div
              key="quests"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6 pb-24"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight">{t.questMap}</h2>
                  <p className="text-slate-500">{t.questSub}</p>
                </div>
                <div className="flex gap-2">
                  {subjects.map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setSelectedSubject(filter)}
                      className={cn(
                        'px-4 py-2 rounded-full text-xs font-bold transition-all',
                        selectedSubject === filter
                          ? 'bg-violet-600 text-white shadow-lg'
                          : 'bg-white text-slate-500 border border-slate-100 hover:border-slate-300'
                      )}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredQuests.map((quest) => (
                  <div
                    key={quest.id}
                    onClick={() => setSelectedQuest(quest)}
                    className="bg-white rounded-[32px] p-6 border border-slate-100 shadow-xs hover:shadow-xl transition-all group overflow-hidden relative cursor-pointer"
                  >
                    <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                      <MapIcon className="w-32 h-32 rotate-12" />
                    </div>
                    {progressMap[quest.id] && (
                      <div className="absolute top-0 left-0 w-full h-1 bg-slate-100">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${((progressMap[quest.id].completedObjectives?.length || 0) / (quest.objectives?.length || 1)) * 100}%`,
                          }}
                          className="h-full bg-emerald-500"
                        />
                      </div>
                    )}
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-violet-500">
                          {quest.subject}
                        </span>
                        <span
                          className={cn(
                            'text-[10px] px-2 py-0.5 rounded-full font-bold',
                            quest.difficulty === 'Hard'
                              ? 'bg-rose-50 text-rose-500'
                              : 'bg-green-50 text-green-500'
                          )}
                        >
                          {quest.difficulty}
                        </span>
                      </div>
                      <h4 className="text-xl font-bold mb-2 group-hover:text-violet-600 transition-colors">
                        {quest.title}
                      </h4>
                      <p className="text-sm text-slate-500 mb-6 line-clamp-2">
                        {quest.description}
                      </p>

                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl mb-6">
                        <div className="text-center">
                          <p className="text-[10px] text-slate-400 font-bold uppercase">XP</p>
                          <p className="font-bold text-slate-900">{quest.xp}</p>
                        </div>
                        <div className="w-px h-8 bg-slate-200" />
                        <div className="text-center">
                          <p className="text-[10px] text-slate-400 font-bold uppercase">Coins</p>
                          <p className="font-bold text-slate-900">{quest.coins}</p>
                        </div>
                        <div className="w-px h-8 bg-slate-200" />
                        <div className="text-center">
                          <p className="text-[10px] text-slate-400 font-bold uppercase">Time</p>
                          <p className="font-bold text-rose-500">
                            <QuestCountdown deadline={quest.deadline ?? ''} />
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-3" onClick={(e) => e.stopPropagation()}>
                        {viewMode === 'teacher' ? (
                          <button
                            onClick={() => handleEditQuest(quest, setActiveTab)}
                            className="flex-1 bg-slate-900 text-white py-4 rounded-full font-bold hover:bg-violet-600 transition-all shadow-lg flex items-center justify-center gap-2"
                          >
                            <Edit3 className="w-4 h-4" /> Edit Quest
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={() => handleCallForBackup(quest)}
                              className="flex-1 py-4 rounded-full border-2 border-rose-100 text-rose-500 font-bold hover:bg-rose-50 transition-all flex items-center justify-center gap-2"
                            >
                              <Target className="w-4 h-4" /> Backup
                            </button>
                            <button
                              onClick={() => handleStartQuest(quest)}
                              className="flex-1 bg-slate-100 text-slate-900 py-4 rounded-full font-bold hover:bg-slate-900 hover:text-white transition-all group-hover:shadow-lg flex items-center justify-center gap-2"
                            >
                              Start <ChevronRight className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Student Quest Forge FAB */}
              {viewMode !== 'teacher' && (
                <motion.button
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    handleManualForge();
                    setActiveTab('forge');
                  }}
                  className="fixed bottom-24 right-6 md:bottom-10 md:right-10 w-16 h-16 bg-slate-900 text-white rounded-full shadow-2xl flex items-center justify-center z-[60] group overflow-hidden border-2 border-white/20"
                >
                  <div className="absolute inset-0 bg-linear-to-tr from-violet-600/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <Sparkles className="w-8 h-8 relative z-10" />
                </motion.button>
              )}
            </motion.div>
          )}

          {activeTab === 'hive' && (
            <motion.div
              key="hive"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col h-[calc(100vh-160px)] md:h-[calc(100vh-120px)] bg-white rounded-[32px] border border-slate-100 shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white z-10">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-linear-to-br from-violet-500 to-sky-400 rounded-2xl flex items-center justify-center text-white shadow-lg">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{t.hive}</h3>
                    <p className="text-xs text-slate-400 flex items-center gap-1">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      Global Squad Channel
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex gap-4 max-w-[80%]',
                      msg.userId === user.uid ? 'ml-auto flex-row-reverse' : ''
                    )}
                  >
                    <img
                      src={msg.userPhoto}
                      className="w-10 h-10 rounded-2xl bg-white shadow-xs self-end mb-1"
                    />
                    <div className="space-y-1">
                      <p
                        className={cn(
                          'text-[10px] font-bold text-slate-400',
                          msg.userId === user.uid ? 'text-right' : ''
                        )}
                      >
                        {msg.userDisplayName} •{' '}
                        {msg.createdAt
                          ?.toDate()
                          .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      <div
                        className={cn(
                          'p-4 rounded-[24px] text-sm leading-relaxed shadow-xs',
                          msg.userId === user.uid
                            ? 'bg-violet-600 text-white rounded-br-none'
                            : msg.isBackupRequest
                              ? 'bg-rose-50 text-rose-700 border-2 border-rose-200 rounded-bl-none'
                              : 'bg-white text-slate-700 rounded-bl-none border border-slate-100'
                        )}
                      >
                        {msg.isBackupRequest && <Target className="w-4 h-4 mb-2 animate-pulse" />}
                        {msg.text}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              <form
                onSubmit={handleSendMessage}
                className="p-4 bg-white border-t border-slate-100 flex gap-2 items-center"
              >
                <input
                  type="text"
                  placeholder={t.placeholderChat}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1 bg-slate-50 border-none rounded-full px-6 py-4 text-sm focus:ring-2 focus:ring-violet-500 outline-hidden transition-all"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="w-14 h-14 bg-slate-900 text-white rounded-full flex items-center justify-center hover:bg-violet-600 hover:scale-105 active:scale-95 disabled:bg-slate-200 transition-all shadow-lg"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </motion.div>
          )}

          {activeTab === 'guide' && (
            <motion.div
              key="guide"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col h-[calc(100vh-120px)] bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden"
            >
              <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight">{t.grade}</h2>
                  <p className="text-slate-500">
                    Monitor and evaluate student progress across the FLARE Node.
                  </p>
                </div>
                <div className="flex gap-4">
                  <div className="bg-violet-50 px-6 py-4 rounded-3xl border border-violet-100 text-center">
                    <p className="text-[10px] font-bold text-violet-400 uppercase tracking-widest mb-1">
                      Pending
                    </p>
                    <p className="text-2xl font-bold text-violet-600">
                      {submissions.filter((s) => s.status === 'submitted').length}
                    </p>
                  </div>
                  <div className="bg-green-50 px-6 py-4 rounded-3xl border border-green-100 text-center">
                    <p className="text-[10px] font-bold text-green-400 uppercase tracking-widest mb-1">
                      Graded
                    </p>
                    <p className="text-2xl font-bold text-green-600">
                      {submissions.filter((s) => s.status === 'graded').length}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex-1 flex overflow-hidden">
                {/* List of Submissions */}
                <div className="w-80 border-r border-slate-50 overflow-y-auto bg-slate-50/30">
                  {submissions.length > 0 ? (
                    <div className="divide-y divide-slate-50">
                      {submissions.map((sub) => (
                        <button
                          key={sub.id}
                          onClick={() => setGradingSub(sub)}
                          className={cn(
                            'w-full p-6 text-left transition-all hover:bg-white flex items-center gap-4',
                            gradingSub?.id === sub.id
                              ? 'bg-white shadow-sm ring-1 ring-slate-100 relative z-10'
                              : ''
                          )}
                        >
                          <div className="relative">
                            <img
                              src={sub.userPhoto}
                              className="w-12 h-12 rounded-2xl bg-white shadow-xs"
                              alt=""
                            />
                            {sub.status === 'submitted' && (
                              <span className="absolute -top-1 -right-1 w-4 h-4 bg-violet-600 border-2 border-white rounded-full" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 truncate">
                              {sub.userDisplayName}
                            </p>
                            <p className="text-[10px] text-slate-400 truncate">{sub.questTitle}</p>
                          </div>
                          <ChevronRight
                            className={cn(
                              'w-4 h-4 transition-colors',
                              gradingSub?.id === sub.id ? 'text-violet-600' : 'text-slate-300'
                            )}
                          />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-12 text-center text-slate-400 text-sm italic">
                      {t.noSubmissions}
                    </div>
                  )}
                </div>

                {/* Grading Area */}
                <div className="flex-1 overflow-y-auto p-12 bg-white">
                  {gradingSub ? (
                    <motion.div
                      key={gradingSub.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="max-w-2xl mx-auto space-y-10"
                    >
                      <div className="flex items-center gap-6">
                        <img
                          src={gradingSub.userPhoto}
                          className="w-20 h-20 rounded-[32px] shadow-xl"
                          alt=""
                        />
                        <div>
                          <h3 className="text-2xl font-bold">{gradingSub.userDisplayName}</h3>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs font-bold text-violet-500 uppercase tracking-widest">
                              {gradingSub.questTitle}
                            </span>
                            <span className="w-1 h-1 bg-slate-300 rounded-full" />
                            <span className="text-xs text-slate-400">
                              Submitted {gradingSub.submittedAt?.toDate().toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-slate-50 p-8 rounded-[40px] relative">
                        <div className="absolute -top-3 -left-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
                          <MessageSquare className="w-4 h-4 text-slate-400" />
                        </div>
                        <p className="text-slate-600 leading-relaxed italic">
                          "{gradingSub.content}"
                        </p>
                      </div>

                      {gradingSub.status === 'submitted' ? (
                        <div className="space-y-8 pt-8 border-t border-slate-100">
                          <div className="grid grid-cols-2 gap-8">
                            <div className="space-y-3">
                              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                                {t.score} (0-100)
                              </label>
                              <div className="relative">
                                <input
                                  type="number"
                                  id="dashboard-score"
                                  className="w-full bg-slate-50 border-none rounded-3xl px-6 py-5 text-xl font-bold focus:ring-2 focus:ring-violet-500 transition-all"
                                  min="0"
                                  max="100"
                                  defaultValue="85"
                                />
                                <Target className="absolute right-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-200" />
                              </div>
                            </div>
                            <div className="space-y-3">
                              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                                {t.feedback}
                              </label>
                              <textarea
                                id="dashboard-feedback"
                                className="w-full bg-slate-50 border-none rounded-3xl px-6 py-5 text-sm focus:ring-2 focus:ring-violet-500 transition-all min-h-[64px] resize-none"
                                placeholder="Write some motivating words..."
                              />
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              const score = parseInt(
                                (document.getElementById('dashboard-score') as HTMLInputElement)
                                  .value
                              );
                              const feedback = (
                                document.getElementById('dashboard-feedback') as HTMLTextAreaElement
                              ).value;
                              handleGradeSubmission(gradingSub, score, feedback);
                            }}
                            className="w-full bg-slate-900 text-white py-6 rounded-[32px] font-bold text-lg hover:bg-violet-600 transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3"
                          >
                            <Zap className="w-5 h-5 text-yellow-400 fill-current" />
                            {t.submitGrade}
                          </button>
                        </div>
                      ) : (
                        <div className="bg-green-50 p-8 rounded-[40px] border border-green-100 flex items-center justify-between">
                          <div>
                            <p className="text-[10px] font-bold text-green-400 uppercase tracking-widest mb-1">
                              Graded Score
                            </p>
                            <p className="text-3xl font-bold text-green-600">
                              {gradingSub.score}/100
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-bold text-green-700">
                              {gradingSub.feedback}
                            </p>
                            <p className="text-[10px] text-green-400 mt-1">
                              Evaluated by {gradingSub.gradedBy}
                            </p>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-30">
                      <Shield className="w-24 h-24 text-slate-200" />
                      <p className="text-slate-400 font-medium">
                        Select a submission from the explorer list to begin evaluation.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'vault' && (
            <motion.div
              key="vault"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="space-y-8"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight">{t.vault}</h2>
                  <p className="text-slate-500">{t.vaultSub}</p>
                </div>
                <div className="bg-linear-to-br from-amber-400 to-orange-500 text-white px-8 py-4 rounded-[24px] font-bold flex items-center gap-3 shadow-xl shadow-amber-100">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <Coins className="w-6 h-6" />
                  </div>
                  <span className="text-2xl">{userStats?.goldCoins || 0}</span>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {VAULT_ITEMS.map((item) => {
                  const purchase = purchases.find((p) => p.itemId === item.id);
                  return (
                    <div
                      key={item.id}
                      className="bg-white p-6 rounded-[40px] border border-slate-100 shadow-xs group hover:shadow-2xl hover:-translate-y-1 transition-all space-y-6 flex flex-col"
                    >
                      <div className="w-full aspect-square bg-slate-50 rounded-[32px] flex items-center justify-center text-5xl group-hover:scale-110 transition-transform bg-linear-to-br from-slate-50 to-white">
                        {item.emoji}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-slate-900">{item.name}</h3>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                          {item.description}
                        </p>
                      </div>

                      {purchase ? (
                        <button
                          onClick={() => handleEquipItem(purchase)}
                          className={cn(
                            'w-full py-4 rounded-full font-bold transition-all flex items-center justify-center gap-2',
                            purchase.isEquipped
                              ? 'bg-slate-900 text-white shadow-xl'
                              : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                          )}
                        >
                          {purchase.isEquipped ? (
                            <Zap className="w-4 h-4 fill-current text-yellow-400" />
                          ) : null}
                          {purchase.isEquipped ? t.equipped : t.equip}
                        </button>
                      ) : (
                        <button
                          onClick={() => handleBuyItem(item)}
                          className="w-full bg-slate-900 text-white py-4 rounded-full font-bold hover:bg-violet-600 transition-all flex items-center justify-center gap-2 group/btn"
                        >
                          <Coins className="w-4 h-4 group-hover/btn:rotate-12 transition-transform" />
                          {item.price}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {activeTab === 'avatar' && (
            <motion.div
              key="avatar"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div>
                <h2 className="text-3xl font-bold tracking-tight">{t.selectHero}</h2>
                <p className="text-slate-500">{t.heroSub}</p>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm flex flex-col items-center justify-center space-y-6">
                  <MascotDisplay
                    xp={userStats?.currentPoints || 0}
                    type={userStats?.characterType}
                    color={userStats?.characterColor}
                  />
                  <div className="text-center">
                    <h3 className="text-2xl font-bold">
                      {CHARACTERS.find((c) => c.id === userStats?.characterType)?.name || 'Hero'}
                    </h3>
                    <p className="text-slate-400 italic">
                      "{CHARACTERS.find((c) => c.id === userStats?.characterType)?.description}"
                    </p>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      {t.selectHero}
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      {CHARACTERS.map((char) => (
                        <button
                          key={char.id}
                          onClick={() =>
                            handleUpdateCharacter(
                              char.id,
                              userStats?.characterColor || MASCOT_COLORS[0].value
                            )
                          }
                          className={cn(
                            'p-4 rounded-3xl border-2 transition-all text-left flex items-center gap-3',
                            userStats?.characterType === char.id
                              ? 'border-violet-500 bg-violet-50/50'
                              : 'border-slate-50 hover:border-slate-200'
                          )}
                        >
                          <span className="text-3xl">{char.emoji}</span>
                          <span className="font-bold text-sm">{char.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      {t.heroColor}
                    </h3>
                    <div className="flex flex-wrap gap-3">
                      {MASCOT_COLORS.map((color) => (
                        <button
                          key={color.name}
                          onClick={() =>
                            handleUpdateCharacter(userStats?.characterType || 'dragon', color.value)
                          }
                          className={cn(
                            'w-12 h-12 rounded-full transition-all border-4 flex items-center justify-center',
                            userStats?.characterColor === color.value
                              ? 'border-slate-900 scale-110 shadow-lg'
                              : 'border-white hover:border-slate-100'
                          )}
                        >
                          <div
                            className={cn(
                              'w-full h-full rounded-full bg-linear-to-tr',
                              color.value
                            )}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    {(user?.email === import.meta.env.VITE_ADMIN_EMAIL ||
                      userStats?.role === 'guide') && (
                      <button
                        onClick={handleToggleRole}
                        className="w-full py-4 rounded-3xl bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 transition-all flex items-center justify-center gap-2 mb-2"
                      >
                        <ShieldCheck className="w-5 h-5" />
                        {userStats?.role === 'guide' ? t.studentMode : t.teacherPortal}
                      </button>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center justify-center gap-3 py-4 rounded-3xl bg-red-50 text-red-600 font-bold hover:bg-red-100 transition-all active:scale-95 border-2 border-red-100"
                    >
                      <LogOut className="w-5 h-5" />
                      {t.exit}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'hall' && (
            <motion.div
              key="hall"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div>
                <h2 className="text-3xl font-bold tracking-tight">{t.fame}</h2>
                <p className="text-slate-500">Top Explorers of the current season.</p>
              </div>

              <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        Rank
                      </th>
                      <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        Explorer
                      </th>
                      <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">
                        XP Points
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {leaderboard.map((entry, index) => (
                      <tr
                        key={entry.id}
                        className={cn(
                          'hover:bg-slate-50/50 transition-colors',
                          entry.userId === user?.uid && 'bg-violet-50/50'
                        )}
                      >
                        <td className="px-8 py-6">
                          <div
                            className={cn(
                              'w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm',
                              index === 0
                                ? 'bg-amber-100 text-amber-600 shadow-sm'
                                : index === 1
                                  ? 'bg-slate-100 text-slate-500'
                                  : index === 2
                                    ? 'bg-orange-100 text-orange-600'
                                    : 'text-slate-400'
                            )}
                          >
                            {index + 1}
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-2xl bg-slate-100 shadow-xs flex items-center justify-center overflow-hidden">
                              {entry.photoURL ? (
                                <img src={entry.photoURL} alt="" />
                              ) : (
                                <Sparkles className="w-5 h-5 text-slate-300" />
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900">
                                {entry.displayName || 'Anonymous Explorer'}
                              </p>
                              <p className="text-[10px] text-slate-400 font-mono">
                                #{entry.userId?.slice(0, 8).toUpperCase()}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <div className="flex flex-col items-end">
                            <span className="font-bold text-slate-900">
                              {entry.currentPoints || 0}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-tighter">
                              {
                                Object.values(RANKS)
                                  .reverse()
                                  .find((r) => (entry.currentPoints || 0) >= r.threshold)?.label
                              }
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'forge' && (
            <motion.div
              key="forge"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight">{t.forge.title}</h2>
                  <p className="text-slate-500">{t.forge.subtitle}</p>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-xs space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-slate-900">AI Forge</h3>
                      <Sparkles className="w-5 h-5 text-amber-400" />
                    </div>
                    <div className="space-y-4">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                        {t.forge.language}
                      </label>
                      <textarea
                        value={forgeMaterial}
                        onChange={(e) => setForgeMaterial(e.target.value)}
                        className="w-full h-48 bg-slate-50 border-none rounded-3xl p-6 text-sm focus:ring-2 focus:ring-violet-500 transition-all resize-none outline-hidden"
                        placeholder={t.forge.inputPlaceholder}
                      />
                    </div>

                    <div className="flex items-center gap-4">
                      <label className="flex-1 cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => setForgeImage(reader.result as string);
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                        <div className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-slate-200 rounded-3xl text-slate-400 hover:border-violet-300 hover:text-violet-500 transition-all text-xs font-bold bg-slate-50/50">
                          {forgeImage ? (
                            <div className="flex items-center gap-2">
                              <Check className="w-4 h-4 text-emerald-500" />
                              <span>Image Linked</span>
                            </div>
                          ) : (
                            <>
                              <MapIcon className="w-4 h-4" />
                              {t.forge.imageUpload}
                            </>
                          )}
                        </div>
                      </label>
                      {forgeImage && (
                        <button
                          onClick={() => setForgeImage(null)}
                          className="p-4 bg-rose-50 text-rose-500 rounded-3xl hover:bg-rose-100 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <button
                      disabled={isForging || (!forgeMaterial.trim() && !forgeImage)}
                      onClick={generateQuestWithAI}
                      className="w-full bg-slate-900 text-white py-5 rounded-[24px] font-bold text-lg hover:bg-violet-600 transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3 disabled:bg-slate-400"
                    >
                      {isForging ? (
                        <>
                          <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          {t.forge.generating}
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-5 h-5 text-amber-400" />
                          {t.forge.generate}
                        </>
                      )}
                    </button>
                  </div>

                  <div
                    className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-xs group hover:border-violet-200 transition-all cursor-pointer"
                    onClick={handleManualForge}
                  >
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-violet-50 transition-colors">
                        <Edit3 className="w-8 h-8 text-slate-300 group-hover:text-violet-400" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">{t.manualForge}</h4>
                        <p className="text-xs text-slate-500">{t.manualForgeSub}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {forgedQuest ? (
                    <div className="space-y-6 relative">
                      <QuestForgeEditor
                        forgedQuest={forgedQuest}
                        setForgedQuest={setForgedQuest}
                        lang={lang}
                        t={t}
                      />
                      <div className="flex gap-4 sticky bottom-6 z-30 bg-white/80 backdrop-blur-xl p-4 rounded-[32px] border border-slate-200 shadow-2xl mx-2">
                        <button
                          onClick={() => {
                            setForgedQuest(null);
                            setEditingQuestId(null);
                          }}
                          className="flex-1 bg-white border border-slate-200 text-slate-500 py-4 rounded-2xl font-bold hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-all shadow-sm"
                        >
                          Discard
                        </button>
                        <button
                          onClick={() => saveDraftQuest(setActiveTab)}
                          className="flex-1 bg-white border border-slate-200 text-slate-500 py-4 rounded-2xl font-bold hover:bg-violet-50 hover:text-violet-600 hover:border-violet-200 transition-all shadow-sm flex items-center justify-center gap-2"
                        >
                          <Save className="w-4 h-4" />
                          {t.forge.saveDraft}
                        </button>
                        <button
                          onClick={() => publishForgedQuest(setActiveTab)}
                          className="flex-[2] bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-violet-600 transition-all shadow-xl flex items-center justify-center gap-2 active:scale-95"
                        >
                          <Check className="w-5 h-5 text-emerald-400" />
                          {editingQuestId ? 'Update & Sync' : t.forge.save}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full min-h-[400px] border-2 border-dashed border-slate-200 rounded-[40px] flex flex-col items-center justify-center text-center p-12 space-y-6 bg-white/30 backdrop-blur-sm grayscale opacity-40">
                      <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center">
                        <Sword className="w-10 h-10 text-slate-400" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-400">{t.forge.review}</h4>
                        <p className="text-sm text-slate-300 mt-1">
                          Generated quest will appear here for your review.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {viewMode === 'teacher' && (
                <div className="pt-12 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-2xl font-bold tracking-tight">Quest Library</h3>
                      <p className="text-sm text-slate-500">
                        Manage and edit your forged petualangan.
                      </p>
                    </div>
                    <div className="px-6 py-2 bg-slate-100 rounded-full text-xs font-bold text-slate-500">
                      {allQuests.length} Quests Total
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {allQuests.map((q) => (
                      <div
                        key={q.id || q.title}
                        className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group hover:border-violet-200 transition-all"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-violet-50 transition-colors">
                            <BookOpen className="w-6 h-6 text-slate-300 group-hover:text-violet-400" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 line-clamp-1">{q.title}</p>
                            <div className="flex items-center gap-2">
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                {q.subject}
                              </p>
                              {q.status === 'draft' && (
                                <span className="text-[8px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-md font-black uppercase tracking-tighter border border-slate-200">
                                  Draft
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleEditQuest(q, setActiveTab)}
                          className="p-3 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-2xl transition-all"
                          title="Edit Quest"
                        >
                          <Edit3 className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-slate-100 flex items-center justify-around p-3 pb-8 z-50">
        {(viewMode === 'teacher'
          ? [
              { id: 'home', icon: Home },
              { id: 'forge', icon: Sparkles },
              { id: 'guide', icon: ShieldCheck },
              { id: 'hive', icon: MessageSquare },
              { id: 'sos', icon: HelpCircle },
            ]
          : [
              { id: 'home', icon: Home },
              { id: 'quests', icon: MapIcon },
              { id: 'hive', icon: MessageSquare },
              { id: 'vault', icon: Shield },
              { id: 'hall', icon: Trophy },
            ]
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              'p-3 rounded-2xl transition-all',
              activeTab === item.id
                ? 'bg-violet-600 text-white shadow-lg -translate-y-2'
                : 'text-slate-400'
            )}
          >
            <item.icon className="w-6 h-6" />
          </button>
        ))}
      </nav>

      <AnimatePresence>
        {toast && (
          <motion.div
            key="global-toast"
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className="fixed bottom-24 md:bottom-10 left-1/2 -translate-x-1/2 z-[1000] px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-white/20 backdrop-blur-xl min-w-[240px] max-w-[90vw]"
            style={{
              backgroundColor:
                toast.type === 'error'
                  ? 'rgba(239, 68, 68, 0.95)'
                  : toast.type === 'success'
                    ? 'rgba(16, 185, 129, 0.95)'
                    : 'rgba(79, 70, 229, 0.95)',
              color: 'white',
            }}
          >
            <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0 text-xs font-black">
              {toast.type === 'error' ? '!' : toast.type === 'success' ? '✓' : 'ℹ'}
            </div>
            <p className="font-bold text-[13px] tracking-tight flex-1">{toast.message}</p>
            <button
              onClick={() => setToast(null)}
              className="p-1 hover:bg-white/10 rounded-lg transition-colors ml-2"
            >
              <X className="w-3.5 h-3.5 opacity-60" />
            </button>
          </motion.div>
        )}
        {showEvolutionCelebration && evolvedStage && (
          <EvolutionCelebration
            key="evolution-celebration"
            stage={evolvedStage}
            onClose={() => setShowEvolutionCelebration(false)}
          />
        )}
        {user && userStats && userStats.hasCompletedOnboarding === false && (
          <OnboardingTutorial
            key="onboarding-tutorial"
            lang={lang}
            onComplete={handleCompleteOnboarding}
          />
        )}
        {selectedQuest && (
          <QuestDetailModal
            key={`quest-detail-${selectedQuest.id}`}
            quest={selectedQuest}
            onClose={() => setSelectedQuest(null)}
            onStart={handleStartQuest}
            onBackup={handleCallForBackup}
            lang={lang}
            progress={progressMap[selectedQuest.id]}
          />
        )}
        {activeQuestId && user && allQuests.find((q) => q.id === activeQuestId) && (
          <QuestWorkspace
            key={`quest-workspace-${activeQuestId}`}
            quest={allQuests.find((q) => q.id === activeQuestId)}
            lang={lang}
            userId={user.uid}
            onQuit={handleQuitQuest}
            onComplete={handleCompleteQuest}
            onSOS={() => handleCallForBackup(allQuests.find((q) => q.id === activeQuestId))}
            setToast={setToast}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
