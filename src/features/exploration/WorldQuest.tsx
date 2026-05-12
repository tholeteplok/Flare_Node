import React, { useState, useEffect } from 'react';
import { MCQuestion, TFQuestion } from '@/features/forge/ManualForge/QuestionTypes';
import { LOCALES } from '@/lib/locales';
import { playSound, SFX } from '@/features/gamification/constants';
import { db } from '@/lib/firebase';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

type WorldQuestProps = {
  stream: string;
  region: string;
  dungeon: string;
  quest: any;
  userId: string;
  lang: 'en' | 'id';
  onComplete: () => void;
  setToast: (t: any) => void;
};

type AnswerState = {
  [key: string]: any;
};

const WorldQuest: React.FC<WorldQuestProps> = ({
  stream,
  region,
  dungeon,
  quest,
  userId,
  lang,
  onComplete,
  setToast,
}) => {
  const t = LOCALES[lang];
  const [answers, setAnswers] = useState<AnswerState>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [completedQuestions, setCompletedQuestions] = useState(0);

  useEffect(() => {
    const loadProgress = async () => {
      const questRef = doc(db, 'users', userId, 'quests', quest.id);
      const questSnap = await getDoc(questRef);
      if (questSnap.exists()) {
        const data = questSnap.data();
        if (data.answers) setAnswers(data.answers);
        if (data.submitted) setSubmitted(true);
        if (data.score !== undefined) setScore(data.score);
      }
    };
    loadProgress();
  }, [userId, quest.id]);

  useEffect(() => {
    const mcCount = (quest.questions || []).filter((q: any) => q.type === 'mc').length;
    const tfCount = (quest.questions || []).filter((q: any) => q.type === 'tf').length;
    setTotalQuestions(mcCount + tfCount);
  }, [quest.questions]);

  const handleMCAnswer = (questionId: string, selectedIndex: number) => {
    if (submitted) return;
    const newAnswers = { ...answers, [questionId]: selectedIndex };
    setAnswers(newAnswers);
    autoSaveProgress(newAnswers);
  };

  const handleTFAnswer = (questionId: string, selectedAnswer: boolean) => {
    if (submitted) return;
    const newAnswers = { ...answers, [questionId]: selectedAnswer };
    setAnswers(newAnswers);
    autoSaveProgress(newAnswers);
  };

  const autoSaveProgress = async (currentAnswers: AnswerState) => {
    try {
      await setDoc(
        doc(db, 'users', userId, 'quests', quest.id),
        {
          answers: currentAnswers,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (e) {
      console.error('Auto-save failed:', e);
    }
  };

  const handleSubmit = async () => {
    if (submitted) return;

    const questions = quest.questions || [];
    let correctCount = 0;
    let gradedCount = 0;

    for (const q of questions) {
      if (q.type === 'mc') {
        const answer = answers[q.id];
        if (answer === q.correctAnswer) {
          correctCount++;
        }
        gradedCount++;
      } else if (q.type === 'tf') {
        const answer = answers[q.id];
        if (answer === q.correctAnswer) {
          correctCount++;
        }
        gradedCount++;
      }
    }

    const newScore = gradedCount > 0 ? Math.round((correctCount / gradedCount) * 100) : 0;
    setScore(newScore);
    setSubmitted(true);

    try {
      await setDoc(
        doc(db, 'users', userId, 'quests', quest.id),
        {
          score: newScore,
          submitted: true,
          completedAt: serverTimestamp(),
          answers: answers,
        },
        { merge: true }
      );
    } catch (e) {
      console.error('Submit failed:', e);
    }

    playSound(SFX.SUCCESS);
    setToast({ type: 'success', message: lang === 'id' ? 'Quest selesai!' : 'Quest completed!' });
    onComplete();
  };

  const getQuestionStatus = (question: any) => {
    if (!submitted) return 'pending';
    const answer = answers[question.id];
    if (question.type === 'mc' && answer === question.correctAnswer) return 'correct';
    if (question.type === 'tf' && answer === question.correctAnswer) return 'correct';
    if (submitted) return 'incorrect';
    return 'pending';
  };

  const renderMCQuestion = (q: MCQuestion, index: number) => {
    const status = getQuestionStatus(q);
    return (
      <div key={q.id} className="mb-6 p-6 bg-white rounded-[40px] shadow-lg">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold">
            {index + 1}
          </div>
          <div className="flex-grow">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">{q.question}</h3>
            <div className="space-y-3">
              {q.options.map((option, optIndex) => {
                const isSelected = answers[q.id] === optIndex;
                const isCorrect = optIndex === q.correctAnswer;
                let bgClass = 'bg-gray-100 hover:bg-gray-200';
                if (submitted) {
                  if (isCorrect) bgClass = 'bg-green-500 text-white';
                  else if (isSelected && !isCorrect) bgClass = 'bg-red-500 text-white';
                  else bgClass = 'bg-gray-100 text-gray-500';
                } else if (isSelected) {
                  bgClass = 'bg-blue-500 text-white';
                }
                return (
                  <button
                    key={optIndex}
                    onClick={() => handleMCAnswer(q.id, optIndex)}
                    disabled={submitted}
                    className={`w-full text-left px-6 py-4 rounded-[20px] transition-all duration-200 ${
                      submitted && isCorrect ? 'cursor-default' : 'cursor-pointer'
                    } ${bgClass}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {submitted && status === 'correct' && (
              <div className="mt-3 flex items-center text-green-600 font-medium">
                <span className="mr-2">✓</span>
                {lang === 'id' ? 'Benar!' : 'Correct!'}
              </div>
            )}
            {submitted && status === 'incorrect' && (
              <div className="mt-3 flex items-center text-red-600 font-medium">
                <span className="mr-2">✗</span>
                {lang === 'id' ? 'Salah' : 'Incorrect'}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderTFQuestion = (q: TFQuestion, index: number) => {
    const status = getQuestionStatus(q);
    const selectedAnswer = answers[q.id];
    return (
      <div key={q.id} className="mb-6 p-6 bg-white rounded-[40px] shadow-lg">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white font-bold">
            {index + 1}
          </div>
          <div className="flex-grow">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">{q.question}</h3>
            <div className="grid grid-cols-2 gap-4">
              {[true, false].map((answer) => {
                const isSelected = selectedAnswer === answer;
                const isCorrect = answer === q.correctAnswer;
                let bgClass = 'bg-gray-100 hover:bg-gray-200';
                if (submitted) {
                  if (isCorrect) bgClass = 'bg-green-500 text-white';
                  else if (isSelected && !isCorrect) bgClass = 'bg-red-500 text-white';
                  else bgClass = 'bg-gray-100 text-gray-500';
                } else if (isSelected) {
                  bgClass = 'bg-purple-500 text-white';
                }
                return (
                  <button
                    key={answer.toString()}
                    onClick={() => handleTFAnswer(q.id, answer)}
                    disabled={submitted}
                    className={`py-4 rounded-[20px] transition-all duration-200 ${
                      submitted && isCorrect ? 'cursor-default' : 'cursor-pointer'
                    } ${bgClass}`}
                  >
                    {answer
                      ? lang === 'id'
                        ? 'Benar'
                        : 'True'
                      : lang === 'id'
                        ? 'Salah'
                        : 'False'}
                  </button>
                );
              })}
            </div>
            {submitted && status === 'correct' && (
              <div className="mt-3 flex items-center text-green-600 font-medium">
                <span className="mr-2">✓</span>
                {lang === 'id' ? 'Benar!' : 'Correct!'}
              </div>
            )}
            {submitted && status === 'incorrect' && (
              <div className="mt-3 flex items-center text-red-600 font-medium">
                <span className="mr-2">✗</span>
                {lang === 'id' ? 'Salah' : 'Incorrect'}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderSAQuestion = (q: any, index: number) => {
    return (
      <div key={q.id} className="mb-6 p-6 bg-white rounded-[40px] shadow-lg">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold">
            {index + 1}
          </div>
          <div className="flex-grow">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">{q.question}</h3>
            <textarea
              value={answers[q.id] || ''}
              onChange={(e) => {
                if (submitted) return;
                const newAnswers = { ...answers, [q.id]: e.target.value };
                setAnswers(newAnswers);
                autoSaveProgress(newAnswers);
              }}
              disabled={submitted}
              placeholder={lang === 'id' ? 'Jawab dalam paragraf...' : 'Answer in paragraph...'}
              className="w-full px-6 py-4 rounded-[20px] bg-gray-50 border-2 border-gray-200 focus:border-blue-400 focus:outline-none resize-y min-h-[120px] transition-colors duration-200"
            />
            {submitted && answers[q.id] && (
              <div className="mt-3 flex items-center text-blue-600 font-medium">
                <span className="mr-2">✓</span>
                {lang === 'id' ? 'Dikirim - Menunggu Penilaian' : 'Submitted - Awaiting Grading'}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderEssayQuestion = (q: any, index: number) => {
    return (
      <div key={q.id} className="mb-6 p-6 bg-white rounded-[40px] shadow-lg">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-pink-600 flex items-center justify-center text-white font-bold">
            {index + 1}
          </div>
          <div className="flex-grow">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">{q.question}</h3>
            <textarea
              value={answers[q.id] || ''}
              onChange={(e) => {
                if (submitted) return;
                const newAnswers = { ...answers, [q.id]: e.target.value };
                setAnswers(newAnswers);
                autoSaveProgress(newAnswers);
              }}
              disabled={submitted}
              placeholder={
                lang === 'id' ? 'Jawab dengan esai lengkap...' : 'Answer with complete essay...'
              }
              className="w-full px-6 py-4 rounded-[20px] bg-gray-50 border-2 border-gray-200 focus:border-purple-400 focus:outline-none resize-y min-h-[150px] transition-colors duration-200"
            />
            {submitted && answers[q.id] && (
              <div className="mt-3 flex items-center text-blue-600 font-medium">
                <span className="mr-2">✓</span>
                {lang === 'id' ? 'Dikirim - Menunggu Penilaian' : 'Submitted - Awaiting Grading'}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const questions = quest.questions || [];
  const mcQuestions = questions.filter((q: any) => q.type === 'mc');
  const tfQuestions = questions.filter((q: any) => q.type === 'tf');
  const saQuestions = questions.filter((q: any) => q.type === 'sa');
  const essayQuestions = questions.filter((q: any) => q.type === 'essay');

  const completedCount =
    mcQuestions.filter((q: any) => answers[q.id] !== undefined).length +
    tfQuestions.filter((q: any) => answers[q.id] !== undefined).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">{quest.title}</h1>
          <p className="text-gray-600">{quest.description}</p>
          <div className="mt-4 inline-flex items-center px-6 py-2 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-semibold">
            {lang === 'id' ? 'Tingkat Kesulitan:' : 'Difficulty:'} {quest.difficulty}
          </div>
        </div>

        <div className="mb-8 p-6 bg-white rounded-[40px] shadow-lg">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-800">
              {lang === 'id' ? 'Progres Kamu' : 'Your Progress'}
            </h2>
            <span className="text-lg font-bold text-blue-600">
              {completedCount}/{totalQuestions}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-4 rounded-full transition-all duration-500"
              style={{
                width: `${totalQuestions > 0 ? (completedCount / totalQuestions) * 100 : 0}%`,
              }}
            />
          </div>
        </div>

        {submitted && score !== null && (
          <div className="mb-8 p-8 bg-gradient-to-br from-green-400 to-emerald-600 rounded-[40px] text-white text-center shadow-xl">
            <h2 className="text-3xl font-bold mb-2">
              {lang === 'id' ? 'Selamat!' : 'Congratulations!'}
            </h2>
            <p className="text-xl mb-4">
              {lang === 'id' ? 'Skor Quest Kamu:' : 'Your Quest Score:'} {score}%
            </p>
            <div className="inline-block px-8 py-3 bg-white/20 backdrop-blur-sm rounded-[20px] font-bold text-lg">
              {score >= 80
                ? lang === 'id'
                  ? 'Luar Biasa! 🌟'
                  : 'Outstanding! 🌟'
                : score >= 60
                  ? lang === 'id'
                    ? 'Bagus! 👍'
                    : 'Good! 👍'
                  : lang === 'id'
                    ? 'Terus Belajar! 💪'
                    : 'Keep Learning! 💪'}
            </div>
          </div>
        )}

        <div className="space-y-6">
          {mcQuestions.map((q: MCQuestion, index: number) => renderMCQuestion(q, index))}
          {tfQuestions.map((q: TFQuestion, index: number) => renderTFQuestion(q, index))}
          {saQuestions.map((q: any, index: number) => renderSAQuestion(q, index))}
          {essayQuestions.map((q: any, index: number) => renderEssayQuestion(q, index))}
        </div>

        {!submitted && (
          <div className="mt-8 p-6 bg-white rounded-[40px] shadow-lg text-center">
            <button
              onClick={handleSubmit}
              disabled={completedCount < totalQuestions}
              className={`w-full py-4 px-8 rounded-[20px] font-bold text-lg transition-all duration-200 ${
                completedCount >= totalQuestions
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-xl hover:scale-[1.02]'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {lang === 'id' ? 'Kirim Quest' : 'Submit Quest'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export { WorldQuest };
