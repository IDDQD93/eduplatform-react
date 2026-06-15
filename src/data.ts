import type { Assignment, ReviewWork } from './types';

import type { Question } from './types';

export const initialQuestions: Question[] = [
  {
    id: 1,
    title: '',
    type: 'single',
    answer: '',
    options: [
      { id: 1, text: 'Вариант 1', isCorrect: false },
      { id: 2, text: 'Вариант 2', isCorrect: true },
      { id: 3, text: 'Вариант 3', isCorrect: false },
    ],
  },
  {
    id: 2,
    title: '',
    type: 'multiple',
    answer: '',
    options: [
      { id: 1, text: 'Вариант 1', isCorrect: true },
      { id: 2, text: 'Вариант 2', isCorrect: true },
      { id: 3, text: 'Вариант 3', isCorrect: false },
    ],
  },
  {
    id: 3,
    title: '',
    type: 'short',
    answer: '',
    options: [],
  },
];

export const assignments: Assignment[] = [
  { id: 1, title: 'Домашнее задание №1', type: 'test', deadline: '01.06.2026', meta: '10 вопросов' },
  { id: 2, title: 'Лабораторная работа №2', type: 'file', deadline: '15.06.2026', meta: 'Загрузка файла' },
];

export const reviewWorks: ReviewWork[] = [
  { id: 1, student: 'Л.И.А', work: 'Название', submittedAt: '11.03.2026', delay: 'Опоздание: 2 дня', criteria: '2/4', aiScore: '47.8', teacherScore: '—' },
  { id: 2, student: 'Ю.Т.В.', work: 'Название', submittedAt: '08.03.2026', delay: '—', criteria: '4/4', aiScore: '100.0', teacherScore: '—', selected: true },
  { id: 3, student: 'А.С.П.', work: 'Название', submittedAt: '12.04.2026', delay: 'Опоздание: 1 день', criteria: '3/4', aiScore: '73.8', teacherScore: '—' },
  { id: 4, student: 'М.Л.А.', work: 'Название', submittedAt: '11.03.2026', delay: '—', criteria: '2/4', aiScore: '47.8', teacherScore: '—' },
  { id: 5, student: 'М.Л.А.', work: 'Название', submittedAt: '11.03.2026', delay: '—', criteria: '2/4', aiScore: '47.8', teacherScore: '50' },
  { id: 6, student: 'М.Л.А.', work: 'Название', submittedAt: '11.03.2026', delay: '—', criteria: '2/4', aiScore: '47.8', teacherScore: '—' },
];

export const mockApi = {
  createAssignment(data: unknown) {
    return new Promise(resolve => {
      window.setTimeout(() => resolve({ id: Date.now(), data, created: new Date().toISOString() }), 600);
    });
  },
};
