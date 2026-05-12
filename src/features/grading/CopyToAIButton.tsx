import { Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface CopyToAIButtonProps {
  submission: any;
  lang: 'en' | 'id';
}

const translations = {
  en: {
    success: 'Copied to clipboard!',
    copy: 'Copy for AI Grading',
    manual: 'Copy manually',
  },
  id: {
    success: 'Disalin ke clipboard!',
    copy: 'Salin untuk AI Grading',
    manual: 'Salin manual',
  },
};

export function CopyToAIButton({ submission, lang }: CopyToAIButtonProps) {
  const [copied, setCopied] = useState(false);
  const t = translations[lang];

  const formatSubmission = () => {
    const { quest, subject, difficulty, questions, studentAnswer } = submission;

    const header = `=== FLARE NODE — GRADING ASSIST ===
Quest: ${quest}
Mata Pelajaran: ${subject}
Difficulty: ${difficulty}
---`;

    const questionsText = questions
      .map((q: any, i: number) => {
        const questionText = q.question || q.pertanyaan || '';
        const rubric = q.rubric || q.rubrik || '';
        const answer = studentAnswer?.[i] || '';

        return `${i + 1}. ${q.type || q.tipe}
Pertanyaan: ${questionText}
Rubrik: ${rubric}
Jawaban Siswa: ${answer}`;
      })
      .join('\n\n');

    const footer = `---
Berikan skor 0-100 dan feedback singkat.`;

    return `${header}\n${questionsText}\n${footer}`;
  };

  const handleCopy = async () => {
    const text = formatSubmission();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className={cn(
        'flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors',
        copied
          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
          : 'bg-primary text-primary-foreground hover:bg-primary/90'
      )}
    >
      {copied ? (
        <>
          <Check className="w-4 h-4" />
          {t.success}
        </>
      ) : (
        <>
          <Copy className="w-4 h-4" />
          {t.copy}
        </>
      )}
    </button>
  );
}
