import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { doc, getDoc, setDoc, onSnapshot, serverTimestamp, updateDoc, addDoc, runTransaction, collection } from 'firebase/firestore';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { LOCALES } from './lib/locales';
import { db as firebaseDb, auth } from './lib/firebase';
import { OperationType, handleFirestoreError } from './lib/errors';
import { RANKS, EVOLUTION_STAGES, SFX, playSound } from './features/gamification/constants';
import { MOCK_QUESTS } from './lib/mockQuests';
import { calculateQuestXP } from './features/gamification/constants/xpFormula';
import { useUserStats } from './hooks/useUserStats';
import { useHiveChat } from './hooks/useHiveChat';
import { useQuests } from './hooks/useQuests';
import { useSubmissions } from './hooks/useSubmissions';
import { useSosSignals } from './hooks/useSosSignals';
import { TeacherClassroom } from './components/TeacherClassroom';
import { TeacherDashboard } from './components/TeacherDashboard';
import MascotDisplay from './components/ui/MascotDisplay';
import { XPProgress } from './components/ui/XPProgressBar';
import { EvolutionCelebration } from './components/ui/EvolutionCelebration';
import { OnboardingTutorial } from './components/ui/OnboardingTutorial';
import { QuestWorkspace } from './features/guild-hall/QuestWorkspace';
import { QuestDetailModal } from './features/guild-hall/QuestDetailModal';
import { MainLayout } from './app/components/MainLayout';
import { StudentHomeView } from './app/components/views/StudentHomeView';

const db = firebaseDb;

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [lang, setLang] = useState<'en' | 'id'>('en');
  const [viewMode, setViewMode] = useState<'teacher' | 'student'>('student');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [activeQuestId, setActiveQuestId] = useState<string | null>(null);
  const t = LOCALES[lang];
  
  const { userStats, leaderboard, purchases, showEvolutionCelebration, evolvedStage, setShowEvolutionCelebration, fetchLeaderboard } = useUserStats(user, lang);
  const { messages, newMessage, setNewMessage, handleSendMessage } = useHiveChat(user, playSound, SFX.MESSAGE);
  const { allQuests, forgedQuest, setForgedQuest, editingQuestId, setEditingQuestId, isForging, forgeMaterial, setForgeMaterial, forgeImage, setForgeImage, generateQuestWithAI, publishForgedQuest, saveDraftQuest, handleEditQuest, handleManualForge } = useQuests(user, lang, t, playSound, SFX, setToast, MOCK_QUESTS);
  const { submissions, userHistory, progressMap } = useSubmissions(user, activeTab);
  const { sosSignals, resolveSos } = useSosSignals(userStats?.role || null);
  const [gradingSub, setGradingSub] = useState<any>(null);
  const [selectedQuest, setSelectedQuest] = useState<any>(null);

  const handleLanguageChange = async (newLang: 'en' | 'id') => {
    setLang(newLang);
    if (user) try { await updateDoc(doc(db, 'users', user.uid), { language: newLang }); } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (activeTab === 'hall' && user) { const unsub = fetchLeaderboard(); return () => unsub(); }
  }, [activeTab, user]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        try {
          const snap = await getDoc(doc(db, 'users', u.uid));
          if (snap.exists()) {
            const d = snap.data();
            if (d?.language) setLang(d.language as 'en'|'id');
            setViewMode(d?.role === 'guide' ? 'teacher' : 'student');
          }
        } catch (e) { handleFirestoreError(e, OperationType.GET, `users/${u.uid}`); }
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(null), 4000); return () => clearTimeout(t); } }, [toast]);

  const handleLogin = async () => { try { await signInWithPopup(auth, new GoogleAuthProvider()); } catch (e) { console.error(e); } };
  const handleLogout = async () => { try { await signOut(auth); } catch (e) { console.error(e); } };

  const handleStartQuest = async (quest: any) => {
    if (!user || !quest) return;
    setActiveQuestId(quest.id);
    setToast({ message: lang === 'en' ? `Starting ${quest.title}...` : `Memulai ${quest.title}...`, type: 'info' });
    try {
      await setDoc(doc(db, 'quests', quest.id, 'submissions', user.uid), {
        questId: quest.id, questTitle: quest.title, userId: user.uid, userDisplayName: user.displayName, userPhoto: user.photoURL,
        content: `Started ${quest.title}!`, status: 'in-progress', submittedAt: serverTimestamp(),
      }, { merge: true });
      playSound(SFX.SUCCESS);
      setToast({ message: lang === 'en' ? "Quest started!" : "Petualangan dimulai!", type: 'success' });
    } catch (e) { setToast({ message: "Failed to start quest.", type: 'error' }); handleFirestoreError(e, OperationType.WRITE, `quests/${quest.id}/submissions/${user.uid}`); }
  };

  const handleQuitQuest = () => { setActiveQuestId(null); setToast({ message: "Quest abandoned.", type: 'info' }); playSound(SFX.CLICK); };

  const handleCompleteQuest = async () => {
    if (!user || !activeQuestId) return;
    const quest = allQuests.find(q => q.id === activeQuestId);
    if (!quest) return;
    try {
      await setDoc(doc(db, 'quests', activeQuestId, 'submissions', user.uid), { status: 'submitted', completedAt: serverTimestamp() }, { merge: true });
      await runTransaction(db, async (tx) => {
        const s = await tx.get(doc(db, 'users', user.uid, 'stats', 'current'));
        if (!s.exists()) return;
        const d = s.data();
        tx.update(doc(db, 'users', user.uid, 'stats', 'current'), {
          currentPoints: (d.currentPoints||0) + quest.xp, goldCoins: (d.goldCoins||0) + quest.coins,
          totalQuestsDone: (d.totalQuestsDone||0) + 1, updatedAt: new Date().toISOString()
        });
      });
      setToast({ message: "Quest Completed!", type: 'success' }); playSound(SFX.SUCCESS); setActiveQuestId(null);
    } catch (e) { handleFirestoreError(e, OperationType.UPDATE, `quests/${activeQuestId}/submissions/${user.uid}`); }
  };

  const handleGradeSubmission = async (sub: any, score: number, feedback: string) => {
    if (!user) return;
    const { xpEarned, coinsEarned } = calculateQuestXP(score);
    try {
      await setDoc(doc(db, 'quests', sub.questId, 'submissions', sub.userId), { ...sub, score, feedback, xpEarned, coinsEarned, status: 'graded', gradedAt: serverTimestamp(), gradedBy: user.displayName }, { merge: true });
      const ss = await getDoc(doc(db, 'users', sub.userId, 'stats', 'current'));
      if (ss.exists()) {
        const d = ss.data(), np = (d.currentPoints||0) + xpEarned;
        const nr = Object.entries(RANKS).reverse().find(([_,r])=>np>=r.threshold)?.[0]||'COAL';
        const ns = [...EVOLUTION_STAGES].reverse().find(s=>np>=s.minXP)?.id||'egg';
        await setDoc(doc(db, 'users', sub.userId, 'stats', 'current'), { ...d, currentPoints: np, currentRank: nr, evolutionStage: ns, goldCoins: (d.goldCoins||0)+coinsEarned, totalQuestsDone: (d.totalQuestsDone||0)+1, perfectScores: (d.perfectScores||0)+(score===100?1:0), updatedAt: new Date().toISOString() }, { merge: true });
      }
      playSound(SFX.COIN); setGradingSub(null); setToast({ message: "Graded!", type: 'success' });
    } catch (e) { handleFirestoreError(e, OperationType.UPDATE, `users/${sub.userId}/stats/current`); }
  };

  const handleCallForBackup = async (q: any) => {
    if (!user) return;
    try {
      await addDoc(collection(db,'squads','global','hive'), { text:`SOS! Need help with "${q.title}"`, userId:user.uid, userDisplayName:user.displayName, createdAt:serverTimestamp(), userPhoto:user.photoURL, isBackupRequest:true, questId:q.id });
      await addDoc(collection(db,'sosSignals'), { userId:user.uid, userDisplayName:user.displayName, userPhoto:user.photoURL, questId:q.id, questTitle:q.title, subject:q.subject, message:`Needs help`, status:'pending', createdAt:serverTimestamp() });
      setToast({ message: t.backupSent, type: 'success' });
    } catch (e) { handleFirestoreError(e, OperationType.CREATE, 'sosSignals'); }
  };

  const handleBuyItem = async (item: any) => {
    if (!user || !userStats || (userStats.goldCoins||0) < item.price) { setToast({ message: t.insufficientFunds, type: 'error' }); return; }
    try {
      await setDoc(doc(db,'users',user.uid,'purchases',item.id), { itemId:item.id, itemName:item.name, itemType:item.type, emoji:item.emoji, purchasedAt:serverTimestamp(), isEquipped:false });
      await setDoc(doc(db,'users',user.uid,'stats','current'), { ...userStats, goldCoins: userStats.goldCoins - item.price, updatedAt: new Date().toISOString() }, { merge: true });
      playSound(SFX.PURCHASE); setToast({ message: `Purchased ${item.name}!`, type: 'success' });
    } catch (e) { handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}/purchases/${item.id}`); }
  };

  const handleEquipItem = async (p: any) => {
    if (!user) return;
    try { await setDoc(doc(db,'users',user.uid,'purchases',p.itemId), { ...p, isEquipped: !p.isEquipped }, { merge: true }); playSound(SFX.EQUIP); }
    catch (e) { handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}/purchases/${p.itemId}`); }
  };

  const handleUpdateCharacter = async (type: string, color: string) => {
    if (!user) return;
    try { await setDoc(doc(db,'users',user.uid,'stats','current'), { characterType: type, characterColor: color, updatedAt: new Date().toISOString() }, { merge: true }); setToast({ message: t.heroSet, type: 'success' }); playSound(SFX.SUCCESS); }
    catch (e) { handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}/stats/current`); }
  };

  const handleToggleRole = async () => {
    if (!user) return;
    const nr = userStats?.role === 'guide' ? 'student' : 'guide';
    try { await setDoc(doc(db,'users',user.uid,'stats','current'), { role: nr, updatedAt: new Date().toISOString() }, { merge: true }); setToast({ message: `Switched to ${nr}`, type: 'success' }); playSound(SFX.SUCCESS); setActiveTab('home'); }
    catch (e) { handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}/stats/current`); }
  };

  const handleCompleteOnboarding = async () => {
    if (!user) return;
    try { await updateDoc(doc(db,'users',user.uid,'stats','current'), { hasCompletedOnboarding: true, updatedAt: new Date().toISOString() }); setToast({ message: t.welcome+"!", type: 'success' }); playSound(SFX.SUCCESS); }
    catch (e) { setToast({ message: "Failed", type: 'error' }); handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}/stats/current`); }
  };

  const handleToggleMode = () => {
    const nm = viewMode === 'teacher' ? 'student' : 'teacher';
    setViewMode(nm); setActiveTab('home');
    setToast({ message: nm === 'teacher' ? "Teacher Mode" : "Student Mode", type: 'info' });
    playSound(SFX.CLICK);
  };

  if (loading) return (<div className="fixed inset-0 flex items-center justify-center bg-[#F4F7FE]"><motion.div animate={{scale:[1,1.1,1],opacity:[0.5,1,0.5]}} transition={{repeat:Infinity,duration:2}} className="flex flex-col items-center gap-4"><div className="w-16 h-16 bg-linear-to-br from-violet-500 to-sky-400 rounded-2xl shadow-xl flex items-center justify-center text-white"><svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L9.5 9.5L2 12l7.5 2.5L12 22l2.5-7.5L22 12l-7.5-2.5z"/></svg></div><span className="text-slate-500">{t.loading}</span></motion.div></div>);

  if (!user) return (<div className="min-h-screen bg-[#F4F7FE] flex flex-col items-center justify-center p-6 text-center"><motion.div initial={{y:20,opacity:0}} animate={{y:0,opacity:1}} className="max-w-md w-full"><div className="w-24 h-24 bg-linear-to-br from-violet-500 to-sky-400 rounded-3xl shadow-2xl mx-auto mb-8 flex items-center justify-center text-white"><svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L9.5 9.5L2 12l7.5 2.5L12 22l2.5-7.5L22 12l-7.5-2.5z"/></svg></div><h1 className="text-4xl font-bold text-slate-900 mb-4">FLARE Node</h1><p className="text-slate-500 mb-8">{t.tagline}</p><div className="bg-white rounded-3xl p-2 mb-8 flex gap-2 shadow-xs border border-slate-100"><button onClick={()=>setLang('en')} className={`flex-1 py-3 rounded-2xl text-sm font-bold ${lang==='en'?'bg-violet-600 text-white':'text-slate-400'}`}>EN</button><button onClick={()=>setLang('id')} className={`flex-1 py-3 rounded-2xl text-sm font-bold ${lang==='id'?'bg-violet-600 text-white':'text-slate-400'}`}>ID</button></div><button onClick={handleLogin} className="w-full bg-slate-900 text-white rounded-full py-4 font-semibold shadow-xl hover:bg-slate-800">{t.start}</button></motion.div></div>);

  return (<MainLayout user={user} userStats={userStats} viewMode={viewMode} activeTab={activeTab} lang={lang} t={t} onTabChange={setActiveTab} onToggleMode={handleToggleMode} onLogout={handleLogout} onLanguageChange={handleLanguageChange}>
    {activeTab==='home'&&viewMode==='student'&&<StudentHomeView user={user} userStats={userStats} t={t} lang={lang} activeQuests={allQuests.slice(0,4)} progressMap={progressMap} MascotDisplay={MascotDisplay} XPProgress={XPProgress} onJoinClass={()=>setActiveTab('classroom')} onStartQuest={handleStartQuest}/>}
    {activeTab==='home'&&viewMode==='teacher'&&<TeacherDashboard user={user} t={t} stats={{totalStudents:32,activeQuests:allQuests.filter(q=>q.createdBy===user.uid).length,pendingGrades:submissions.filter(s=>s.status==='submitted').length,avgScore:'84%'}} submissions={submissions} sosSignals={sosSignals} resolveSos={(id:string)=>resolveSos(id,user.uid)} messages={messages} setActiveTab={setActiveTab} setGradingSub={setGradingSub}/>}
    {activeTab==='classroom'&&<TeacherClassroom user={user}/>}
    {['forge','guide','analytics','bank','quests','hive','vault','hall','avatar','sos'].includes(activeTab)&&(<div className="text-center py-20"><h2 className="text-2xl font-bold text-slate-400">Work in Progress</h2><p className="text-slate-400 mt-2">This section is being refactored...</p></div>)}
  </MainLayout>);
}
