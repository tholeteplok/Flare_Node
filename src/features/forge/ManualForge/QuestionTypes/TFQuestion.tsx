import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TFQuestionProps {
  question: string;
  correctAnswer: boolean;
  userAnswer?: boolean;
  isCompleted: boolean;
  onAnswer: (answer: boolean) => void;
  lang: 'en' | 'id';
}

export function TFQuestion({
  question,
  correctAnswer,
  userAnswer,
  isCompleted,
  onAnswer,
  lang,
}: TFQuestionProps) {
  const trueSelected = userAnswer === true;
  const falseSelected = userAnswer === false;
  const isCorrect = isCompleted && userAnswer === correctAnswer;

  return (
    <div
      className={cn(
        'rounded-2xl border-2 p-6',
        isCompleted ? 'border-green-500' : 'border-gray-300'
      )}
    >
      <h3 className="mb-6 text-xl font-semibold">{question}</h3>

      <div className="flex gap-4">
        <button
          onClick={() => !isCompleted && onAnswer(true)}
          disabled={isCompleted}
          className={cn(
            'flex-1 rounded-xl py-4 text-2xl font-bold transition-all',
            trueSelected
              ? 'border-2 border-violet-500 bg-violet-50 text-violet-700'
              : 'border-2 border-gray-300 bg-white text-gray-700 hover:border-gray-400'
          )}
        >
          {lang === 'id' ? 'Benar' : 'True'}
        </button>

        <button
          onClick={() => !isCompleted && onAnswer(false)}
          disabled={isCompleted}
          className={cn(
            'flex-1 rounded-xl py-4 text-2xl font-bold transition-all',
            falseSelected
              ? 'border-2 border-violet-500 bg-violet-50 text-violet-700'
              : 'border-2 border-gray-300 bg-white text-gray-700 hover:border-gray-400'
          )}
        >
          {lang === 'id' ? 'Salah' : 'False'}
        </button>
      </div>

      {isCompleted && (
        <div
          className={cn(
            'mt-4 flex items-center gap-2 rounded-lg px-4 py-3',
            isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          )}
        >
          <Check className="h-5 w-5" />
          <span>
            {isCorrect
              ? lang === 'id'
                ? 'Jawaban benar!'
                : 'Correct answer!'
              : lang === 'id'
                ? 'Jawaban salah'
                : 'Incorrect answer'}
          </span>
        </div>
      )}
    </div>
  );
}
