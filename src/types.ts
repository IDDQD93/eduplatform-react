export type PageKey =
  | 'dashboard'
  | 'assignments'
  | 'review'
  | 'archive'
  | 'messages'
  | 'students'
  | 'settings';

export type TaskType = 'file' | 'test';

export type QuestionType = 'single' | 'multiple' | 'short';

export type QuestionOption = {
  id: number;
  text: string;
  isCorrect: boolean;
};

export type Question = {
  id: number;
  title: string;
  type: QuestionType;
  options: QuestionOption[];
  answer: string;
};

export interface Criteria {
  id: number;
  name: string;
}

export interface Assignment {
  id: number;
  title: string;
  type: TaskType;
  deadline: string;
  meta: string;
}

export interface ReviewWork {
  id: number;
  student: string;
  work: string;
  submittedAt: string;
  delay: string;
  criteria: string;
  aiScore: string;
  teacherScore: string;
  selected?: boolean;
}
