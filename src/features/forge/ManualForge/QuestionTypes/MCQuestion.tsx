import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MCQuestionProps {
  question: string;
  options: string[];
  correctOption: number;
  userAnswer?: number;
  isCompleted: boolean;
  onAnswer: (option: number) => void;
  lang: 'en' | 'id';
}

export function MCQuestion({
  question,
  options,
  correctOption,
  userAnswer,
  isCompleted,
  onAnswer,
  lang,
}: MCQuestionProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">{question}</h3>
      <div className="grid grid-cols-1 gap-3">
        {options.map((option, index) => {
          const isSelected = userAnswer === index;
          const isCorrect = correctOption === index;
          const showCorrect = isCompleted && isCorrect;
          const showIncorrect = isCompleted && isSelected && !isCorrect;

          let borderClass = 'border-gray-300';
          if (showCorrect) borderClass = 'border-green-500';
          else if (isSelected) borderClass = 'border-violet-500';
          else if (isCompleted && showIncorrect) borderClass = 'border-red-500';

          return (
            <button
              key={index}
              onClick={() => onAnswer(index)}
              disabled={isCompleted}
              className={cn(
                'flex items-center justify-between rounded-2xl border-2 px-4 py-3 text-left transition-colors',
                borderClass,
                isCompleted ? 'opacity-70' : 'hover:border-violet-400'
              )}
            >
              <span>{option}</span>
              {showCorrect && <Check className="h-5 w-5 text-green-600" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
