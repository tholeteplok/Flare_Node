import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SAQuestionProps {
  question: string;
  correctAnswer: string;
  userAnswer?: string;
  isCompleted: boolean;
  onAnswer: (answer: string) => void;
  lang: 'en' | 'id';
}

export function SAQuestion({
  question,
  correctAnswer,
  userAnswer = '',
  isCompleted,
  onAnswer,
  lang,
}: SAQuestionProps) {
  return (
    <div className="rounded-2xl border-2 border-gray-200 p-6 bg-white">
      <h3 className="text-lg font-medium mb-4">{question}</h3>
      <textarea
        className="w-full rounded-xl border border-gray-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        rows={4}
        value={userAnswer}
        onChange={(e) => onAnswer(e.target.value)}
        disabled={isCompleted}
        placeholder={lang === 'id' ? 'Jawaban Anda...' : 'Your answer...'}
      />
      {isCompleted && (
        <div className="mt-4 flex items-center gap-2">
          <Check className="h-5 w-5 text-green-600" />
          <span className="text-sm text-gray-600">
            {lang === 'id' ? 'Jawaban benar:' : 'Correct answer:'}
          </span>
          <span className="font-medium">{correctAnswer}</span>
        </div>
      )}
    </div>
  );
}
