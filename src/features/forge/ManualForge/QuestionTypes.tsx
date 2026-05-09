export type MCQuestion = {
  id: string;
  type: 'mc';
  question: string;
  options: string[];
  correctAnswer: number;
};

export type TFQuestion = {
  id: string;
  type: 'tf';
  question: string;
  correctAnswer: boolean;
};

export type SAQuestion = {
  id: string;
  type: 'sa';
  question: string;
  answer: string;
};

export type EssayQuestion = {
  id: string;
  type: 'essay';
  question: string;
};

export type Question = MCQuestion | TFQuestion | SAQuestion | EssayQuestion;
