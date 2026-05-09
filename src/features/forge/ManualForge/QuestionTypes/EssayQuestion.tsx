import React from 'react';
import { Check, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EssayQuestionProps {
  question: string;
  rubric: string;
  userAnswer?: string;
  isCompleted: boolean;
  onAnswer: (answer: string) => void;
  lang: 'en' | 'id';
}

export function EssayQuestion({
  question,
  rubric,
  userAnswer = '',
  isCompleted,
  onAnswer,
  lang,
}: EssayQuestionProps) {
  const handleAnswerChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onAnswer(e.target.value);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      console.log('Image uploaded:', e.target.files[0].name);
    }
  };

  return (
    <div className="rounded-2xl border-2 border-gray-200 p-6 bg-white">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{question}</h3>
      </div>

      <div className="mb-4">
        <textarea
          value={userAnswer}
          onChange={handleAnswerChange}
          disabled={isCompleted}
          placeholder={lang === 'id' ? 'Jawaban Anda...' : 'Your answer...'}
          className={cn(
            'w-full h-48 p-4 rounded-xl border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all resize-y',
            isCompleted ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
          )}
        />
      </div>

      <div className="mb-4">
        <label className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl cursor-pointer transition-colors">
          <Upload className="w-5 h-5 text-gray-600" />
          <span className="text-sm text-gray-700">
            {lang === 'id' ? 'Unggah gambar' : 'Upload image'}
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
            disabled={isCompleted}
          />
        </label>
      </div>

      {isCompleted && (
        <div className="mt-4 p-4 bg-green-50 rounded-xl border border-green-200">
          <div className="flex items-start gap-3">
            <Check className="w-6 h-6 text-green-600 mt-1" />
            <div>
              <p className="font-medium text-green-800">
                {lang === 'id' ? 'Jawaban Selesai' : 'Answer Completed'}
              </p>
              <div className="mt-2">
                <p className="text-sm font-semibold text-gray-700 mb-1">
                  {lang === 'id' ? 'Kriteria Penilaian:' : 'Grading Criteria:'}
                </p>
                <p className="text-sm text-gray-600">{rubric}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
