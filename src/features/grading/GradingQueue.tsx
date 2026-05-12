import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Copy, Zap, X, Clock, Award } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LOCALES } from '@/lib/locales';

interface GradingQueueProps {
  submissions: any[];
  onGrade: (submission: any, score: number, feedback: string) => void;
  lang: 'en' | 'id';
  t: any;
}

export function GradingQueue({ submissions, onGrade, lang, t }: GradingQueueProps) {
  const tGrading = LOCALES[lang].grading;
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null);
  const [score, setScore] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const sortedSubmissions = [...submissions].sort(
    (a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime()
  );

  const pendingCount = submissions.filter((s) => !s.graded).length;

  const handleGrade = () => {
    if (selectedSubmission) {
      onGrade(selectedSubmission, score, feedback);
      setSelectedSubmission(null);
      setScore(0);
      setFeedback('');
    }
  };

  const handleCopyToAI = () => {
    const copyText = `${tGrading?.feedbackLabel}: ${feedback}\n${tGrading?.scoreLabel}: ${score}/100`;
    navigator.clipboard.writeText(copyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openGrading = (submission: any) => {
    setSelectedSubmission(submission);
    setScore(submission.score || 0);
    setFeedback(submission.feedback || '');
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">{tGrading?.title}</h2>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              {tGrading?.subtitle}
            </p>
          </div>
        </div>
        {pendingCount > 0 && (
          <div className="px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-black uppercase tracking-widest shadow-lg shadow-amber-200">
            {pendingCount} {tGrading?.pending}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {sortedSubmissions.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
            <div className="w-24 h-24 rounded-full bg-slate-50 flex items-center justify-center">
              <Clock className="w-10 h-10 text-slate-300" />
            </div>
            <div className="space-y-2 max-w-md">
              <h3 className="text-lg font-bold text-slate-700">{tGrading?.emptyTitle}</h3>
              <p className="text-sm text-slate-500">{tGrading?.emptyText}</p>
            </div>
          </div>
        ) : (
          sortedSubmissions.map((submission) => (
            <motion.div
              key={submission.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[28px] p-5 border border-slate-200 shadow-sm hover:border-amber-200 transition-all group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-black uppercase tracking-widest">
                      {submission.questTitle || tGrading?.unknownQuest}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-slate-50 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                      {new Date(submission.submittedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-900 mb-1">
                      {submission.studentName || tGrading?.unknownStudent}
                    </h4>
                    <p className="text-xs font-medium text-slate-500 line-clamp-2">
                      {submission.content || tGrading?.noContent}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => openGrading(submission)}
                  className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 hover:bg-amber-600 hover:text-white transition-all flex items-center justify-center group-hover:scale-110 active:scale-95"
                >
                  <Check className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {selectedSubmission && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-6"
        >
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setSelectedSubmission(null)}
          />
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative bg-white rounded-[40px] shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col"
          >
            <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
              <Zap className="w-64 h-64" />
            </div>

            <div className="relative z-10 px-8 py-6 border-b border-slate-100 bg-white flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900">{tGrading?.gradeSubmission}</h2>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    {selectedSubmission.studentName || tGrading?.unknownStudent}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedSubmission(null)}
                className="w-10 h-10 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative z-10 flex-1 overflow-y-auto p-8 space-y-6">
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1 mb-3 block">
                  {tGrading?.submissionContent}
                </label>
                <p className="text-sm font-medium text-slate-700 leading-relaxed">
                  {selectedSubmission.content || tGrading?.noContent}
                </p>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                  {tGrading?.scoreLabel}
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={score}
                    onChange={(e) =>
                      setScore(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))
                    }
                    className="w-24 px-4 py-3 rounded-2xl border-2 border-slate-200 bg-slate-50 text-slate-900 text-xl font-black focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all"
                  />
                  <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                    /100
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                  {tGrading?.feedbackLabel}
                </label>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="w-full h-40 p-4 rounded-2xl border-2 border-slate-200 bg-slate-50 text-slate-700 text-sm font-medium leading-relaxed focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all resize-none"
                  placeholder={tGrading?.feedbackPlaceholder || 'Provide detailed feedback...'}
                />
              </div>

              <button
                onClick={handleCopyToAI}
                className={cn(
                  'w-full py-4 rounded-2xl font-black uppercase tracking-widest text-sm transition-all flex items-center justify-center gap-3',
                  copied
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800'
                )}
              >
                {copied ? (
                  <>
                    <Check className="w-5 h-5" />
                    {tGrading?.copied}
                  </>
                ) : (
                  <>
                    <Copy className="w-5 h-5" />
                    {tGrading?.copyToAI}
                  </>
                )}
              </button>
            </div>

            <div className="relative z-10 px-8 py-6 border-t border-slate-100 bg-white flex items-center justify-end gap-3">
              <button
                onClick={() => setSelectedSubmission(null)}
                className="px-6 py-3 rounded-2xl text-slate-500 font-bold text-sm hover:bg-slate-50 transition-all"
              >
                {tGrading?.cancel}
              </button>
              <button
                onClick={handleGrade}
                disabled={score === 0 && !feedback.trim()}
                className={cn(
                  'flex items-center gap-2 px-8 py-3 rounded-2xl font-black text-sm transition-all shadow-lg active:scale-95',
                  score === 0 && !feedback.trim()
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-amber-500 text-white hover:bg-amber-600 shadow-amber-200'
                )}
              >
                <Check className="w-4 h-4" />
                {tGrading?.submitGrade}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
