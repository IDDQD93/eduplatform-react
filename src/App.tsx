import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { ComponentType, } from 'react';
import { NavLink, Route, Routes, useLocation, useNavigate, useParams, Navigate, } from 'react-router-dom';
import { initialQuestions, reviewWorks } from './data';
import type { Criteria, Question, TaskType } from './types';
import { AcademicCapIcon } from "./components/icons/AcademicCapIcon";
import { HomeIcon } from "./components/icons/HomeIcon";
import { AssignmentsIcon } from "./components/icons/AssignmentsIcon";
import { ReviewIcon } from "./components/icons/ReviewIcon";
import { ArchiveIcon } from "./components/icons/ArchiveIcon";
import { MessagesIcon } from "./components/icons/MessagesIcon";
import { StudentsIcon } from "./components/icons/StudentsIcon";
import { SettingsIcon } from "./components/icons/SettingsIcon";
import { UserAvatarIcon } from "./components/icons/UserAvatarIcon";
import { createWidget } from "./api/widgets";
import { dispatchWidgetUpdated } from './widget/dispatchWidgetUpdated';
import {
  createAssignment,
  deleteAssignment,
  getAssignments,
  type AssignmentOut,
} from "./api/assignments";

import {
  createQuestion,
  deleteQuestionRequest,
  getQuestions,
} from './api/questions';

import {
  fromBackendQuestion,
  toBackendQuestion,
} from './utils/questionMappers';

import { defaultApiContext } from "./api/client";
import { mapTaskTypeToBackend } from "./utils/assignmentMappers";

import {
  createConversation,
  getConversationMessages,
  listConversations,
  sendConversationMessage,
  type ConversationOut,
  type MessageOut,
} from './api/chat';

import {
  getAssignmentSubmissions,
  getSubmission,
  gradeSubmission,
  type SubmissionOut,
} from './api/submissions';

import { StudentLayout } from './layouts/StudentLayout';

import {
  StudentArchivePage,
  StudentAssignmentsPage,
  StudentDashboardPage,
  StudentSettingsPage,
  StudentTeachersPage,
  StudentAssignmentPage,
  StudentTestPage,
} from './pages/student/StudentPlaceholderPages';

import { saveHomeworkDetails } from './api/homework';
import { StudentSubmissionDetailsPage } from './pages/student/StudentSubmissionDetailsPage';
import { StudentAiCheckingPage } from './pages/student/StudentAiCheckingPage';
import { useAuth } from './auth/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { StudentMessagesPage } from './pages/student/StudentMessagesPage';



type IconProps = {
  className?: string;
};

type NavItem = {
  to: string;
  label: string;
  icon: ComponentType<IconProps>;
  badge?: number;
};

const navItems: NavItem[] = [
  { to: "/", label: "Главная", icon: HomeIcon },
  { to: "/assignments", label: "Задания", icon: AssignmentsIcon },
  { to: "/review", label: "На проверку", icon: ReviewIcon, badge: 12 },
  { to: "/archive", label: "Архив", icon: ArchiveIcon },
  { to: "/messages", label: "Сообщения", icon: MessagesIcon },
  { to: "/students", label: "Студенты", icon: StudentsIcon },
  { to: "/settings", label: "Настройки", icon: SettingsIcon },
];

function Logo({ onClose }: { onClose?: () => void }) {
  return (
    <NavLink
      to="/dashboard"
      className="logo"
      onClick={onClose}
      aria-label="EduPlatform — главная"
    >
      <AcademicCapIcon className="logo__icon" />
      <span className="logo__text">EduPlatform</span>
    </NavLink>
  );
}

function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const { session, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };
  const location = useLocation();

  const isAssignmentsActive = location.pathname.startsWith('/assignments');

  return (
    <>
      <aside className={`sidebar${open ? ' is-open' : ''}`} id="sidebar" role="navigation" aria-label="Основная навигация">
        <div className="sidebar__header">
          <NavLink to="/dashboard" onClick={onClose}>
            <Logo />
          </NavLink>
        </div>

        <nav className="sidebar__nav">
          <ul className="nav__list" role="list">
            {navItems.map(item => {
              const Icon = item.icon;

              const active =
                item.to === "/assignments"
                  ? isAssignmentsActive
                  : location.pathname === item.to;

              return (
                <li className="nav__item" key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={onClose}
                    className={`nav__link${active ? " nav__link--active" : ""}`}
                  >
                    <Icon className="nav__icon" />

                    {item.label}

                    {item.badge ? (
                      <span className="nav__badge">{item.badge}</span>
                    ) : null}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar__user">
          <div className="user-avatar" aria-hidden="true">
            <UserAvatarIcon className="user-avatar__icon" />
          </div>
          <div className="user-info">
            <span className="user-name">
              {session?.user.name ?? 'Пользователь'}
            </span>
            <span className="user-role">Преподаватель</span>
          </div>
          <button
            className="sidebar-logout"
            type="button"
            onClick={handleLogout}
            aria-label="Выйти из аккаунта"
            title="Выйти"
          >
            ↪
          </button>
        </div>
      </aside>

      <div
        className={`sidebar-overlay${open ? ' is-visible' : ''}`}
        id="sidebarOverlay"
        aria-hidden={!open}
        onClick={onClose}
      />
    </>
  );
}

function MobileHeader({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <header className="mobile-header" role="banner">
      <button
        className="burger-btn"
        aria-label="Открыть меню"
        aria-expanded={open}
        aria-controls="sidebar"
        onClick={onToggle}
      >
        <span className="burger-line" />
        <span className="burger-line" />
        <span className="burger-line" />
      </button>
      <NavLink to="/dashboard"><Logo /></NavLink>
    </header>
  );
}

function Toast({ message }: { message: string }) {
  return (
    <div className={`toast${message ? ' is-shown' : ''}`} role="alert" aria-live="assertive">
      {message}
    </div>
  );
}

function DashboardPage() {
  const navigate = useNavigate();

  return (
    <section className="page" aria-labelledby="dashboard-title">
      <div className="page-header">
        <h1 className="page-title" id="dashboard-title">Дашборд</h1>
      </div>
      <div className="dashboard-stats">
        <article className="stat-card"><span className="stat-card__label">Активных заданий</span><span className="stat-card__value">8</span></article>
        <article className="stat-card"><span className="stat-card__label">На проверку</span><span className="stat-card__value stat-card__value--accent">12</span></article>
        <article className="stat-card"><span className="stat-card__label">Студентов</span><span className="stat-card__value">47</span></article>
        <article className="stat-card"><span className="stat-card__label">Архив работ</span><span className="stat-card__value">156</span></article>
      </div>
      <div className="dashboard-recent">
        <h2 className="section-title">Последние сдачи</h2>
        <p className="text-muted">Перейдите в раздел «На проверку» для просмотра всех работ.</p>
        <button className="btn btn--primary" onClick={() => navigate('/review')}>Перейти к проверке</button>
      </div>
    </section>
  );
}

type AssignmentsPageProps = {
  assignments: AssignmentOut[];
  isLoading: boolean;
  error: string | null;
  onDelete: (assignmentId: number) => void;
};


function AssignmentsPage({
  assignments,
  isLoading,
  error,
  onDelete,
}: AssignmentsPageProps) {
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <section className="page" aria-labelledby="assignments-title">
        <div className="page-header">
          <h1 className="page-title" id="assignments-title">Задания</h1>
          <button
            className="btn btn--primary"
            onClick={() => navigate("/assignments/create")}
          >
            + Создать задание
          </button>
        </div>

        <p className="text-muted">Задания загружаются...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="page" aria-labelledby="assignments-title">
        <div className="page-header">
          <h1 className="page-title" id="assignments-title">
            Задания
          </h1>

          <button
            className="btn btn--primary"
            type="button"
            onClick={() => navigate('/assignments/create')}
          >
            + Создать задание
          </button>
        </div>

        <p className="text-danger">{error}</p>
      </section>
    );
  }

  return (
    <section className="page" aria-labelledby="assignments-title">
      <div className="page-header">
        <h1 className="page-title" id="assignments-title">
          Задания
        </h1>

        <button
          className="btn btn--primary"
          type="button"
          onClick={() => navigate('/assignments/create')}
        >
          + Создать задание
        </button>
      </div>

      <div className="assignments-list">
        {assignments.length === 0 ? (
          <p className="text-muted">Заданий пока нет.</p>
        ) : (
          assignments.map((assignment) => (
            <article className="assignment-card" key={assignment.id}>
              <div className="assignment-card__info">
                <h3 className="assignment-card__title">{assignment.title}</h3>

                <span
                  className={`badge ${assignment.type === 'test' ? 'badge--blue' : 'badge--gray'
                    }`}
                >
                  {assignment.type === 'test' ? 'Тест' : 'Файл'}
                </span>
              </div>

              <div className="assignment-card__meta">
                <span className="text-muted">
                  Дедлайн:{' '}
                  {assignment.deadline
                    ? new Date(assignment.deadline).toLocaleDateString('ru-RU')
                    : '—'}
                </span>

                <span className="text-muted">
                  Макс. балл: {assignment.max_score}
                </span>
              </div>

              <div className="assignment-card__actions">
                {assignment.type === 'test' ? (
                  <button
                    className="btn btn--outline btn--sm"
                    type="button"
                    onClick={() =>
                      navigate(`/assignments/${assignment.id}/constructor`)
                    }
                  >
                    Конструктор
                  </button>
                ) : null}

                <button
                  className="btn btn--outline btn--sm"
                  type="button"
                >
                  Редактировать
                </button>

                <button
                  className="btn btn--outline btn--sm btn--danger"
                  type="button"
                  onClick={() => onDelete(assignment.id)}
                >
                  Удалить
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

type CreateAssignmentFormData = {
  title: string;
  description: string;
  taskType: TaskType;
  deadlineDate: string;
  deadlineTime: string;
};

type CreateAssignmentPageProps = {
  criteria: Criteria[];
  setCriteria: (criteria: Criteria[]) => void;
  questionCount: number;
  showToast: (message: string) => void;
  onCreated: (data: CreateAssignmentFormData) => Promise<AssignmentOut>;
};

function CreateAssignmentPage({
  criteria,
  setCriteria,
  questionCount,
  showToast,
  onCreated,
}: CreateAssignmentPageProps) {
  const navigate = useNavigate();
  const [taskType, setTaskType] = useState<TaskType>('test');
  const [timeLimitEnabled, setTimeLimitEnabled] = useState(true);
  const [criteriaValue, setCriteriaValue] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const addCriteria = () => {
    const value = criteriaValue.trim();
    if (!value) {
      showToast('Введите название критерия');
      return;
    }
    setCriteria([...criteria, { id: Date.now(), name: value }]);
    setCriteriaValue('');
  };

  const removeCriteria = (id: number) => {
    setCriteria(criteria.filter(item => item.id !== id));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();


    const form = new FormData(event.currentTarget);
    const title = String(form.get('title') || '').trim();
    const description = String(form.get('description') || '').trim();

    console.log('FORM RAW VALUES', {
      title,
      description,
      deadline: form.get('deadline'),
      deadlineTime: form.get('deadlineTime'),
    });

    if (!title) {
      showToast('Введите название задания');
      return;
    }

    if (!description) {
      showToast('Введите описание задания');
      return;
    }

    const deadlineDate = String(form.get('deadline') || '');
    const deadlineTime = String(form.get('deadlineTime') || '12:00');

    setSubmitting(true);

    try {
      console.log('FORM SUBMIT DATA', {
        title,
        description,
        taskType,
        deadlineDate,
        deadlineTime,
      });

      const createdAssignment = await onCreated({
        title,
        description,
        taskType,
        deadlineDate,
        deadlineTime,
      });


      if (taskType === 'file') {
        await saveHomeworkDetails(createdAssignment.id, {
          prompt: description || title,
          reference_answer: '',
          grading_criteria:
            'Оценивается полнота ответа, корректность решения, структура и оформление.',
          accepted_formats: ['pdf', 'docx', 'txt', 'png', 'jpg'],
        });
      }


      showToast('Задание успешно создано!');

      if (taskType === 'test') {
        navigate(`/assignments/${createdAssignment.id}/constructor`);
      } else {
        navigate('/assignments');
      }
    } catch (error) {
      console.error(error);
      showToast('Ошибка при создании задания');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page" aria-labelledby="create-title">
      <div className="page-header page-header--back">
        <button className="back-btn" aria-label="Назад" onClick={() => navigate('/assignments')}>‹</button>
        <h1 className="page-title" id="create-title">Создание задания</h1>
      </div>

      <form className="create-layout" onSubmit={onSubmit}>
        <div className="create-layout__main">
          <div className="form-group">
            <label className="form-label" htmlFor="taskTitle">Название задания</label>
            <input type="text" id="taskTitle" name="title" className="form-input" placeholder="Введите название" />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="taskDesc">Описание</label>
            <textarea id="taskDesc" name="description" className="form-textarea" placeholder="Введите описание" rows={5} />
          </div>
          <div className="form-group">
            <button className="btn-attach" type="button">📎 Прикрепить файл</button>
          </div>
          <div className="form-group">
            <label className="form-label">Тип задания</label>
            <div className="type-toggle" role="group" aria-label="Тип задания">
              <button
                className={`type-toggle__btn${taskType === 'file' ? ' type-toggle__btn--active' : ''}`}
                type="button"
                aria-pressed={taskType === 'file'}
                onClick={() => setTaskType('file')}
              >
                Файл
              </button>
              <button
                className={`type-toggle__btn${taskType === 'test' ? ' type-toggle__btn--active' : ''}`}
                type="button"
                aria-pressed={taskType === 'test'}
                onClick={() => setTaskType('test')}
              >
                Тест
              </button>
            </div>
          </div>

          {taskType === 'test' ? (
            <div className="test-settings">
              <h2 className="section-title">Настройки теста</h2>

              <p className="text-muted">
                Количество вопросов: <strong>{questionCount}</strong>
              </p>

              <p className="text-muted">
                Конструктор откроется автоматически после создания тестового задания.
              </p>
            </div>
          ) : null}
        </div>

        <aside className="create-layout__aside" aria-label="Настройки задания">
          <h2 className="section-title">Настройки</h2>

          <div className="form-group">
            <label className="form-label">Дедлайн</label>
            <div className="deadline-row">
              <div className="input-icon-wrap">
                <input type="date" className="form-input" name="deadline" defaultValue="2026-01-01" />
              </div>
              <input type="time" className="form-input form-input--time" name="deadlineTime" defaultValue="12:00" />
            </div>
          </div>

          <div className="form-group">
            <div className="toggle-row">
              <label className="form-label" htmlFor="timeLimitToggle">Ограничение по времени</label>
              <label className="toggle" aria-label="Ограничение по времени">
                <input
                  type="checkbox"
                  id="timeLimitToggle"
                  className="toggle__input"
                  checked={timeLimitEnabled}
                  onChange={event => setTimeLimitEnabled(event.target.checked)}
                />
                <span className="toggle__slider" />
              </label>
            </div>
            {timeLimitEnabled ? (
              <div className="time-limit-row">
                <input type="number" className="form-input" defaultValue="30" min="1" />
                <select className="form-select" defaultValue="min"><option value="min">минут</option><option value="hr">часов</option></select>
              </div>
            ) : null}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="criteriaInput">Критерии оценки</label>
            <input
              type="text"
              id="criteriaInput"
              className="form-input"
              placeholder="Введите название"
              value={criteriaValue}
              onChange={event => setCriteriaValue(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addCriteria();
                }
              }}
            />
            <button className="link-btn" type="button" onClick={addCriteria}>Добавить критерий</button>
            <ul className="criteria-list" aria-live="polite">
              {criteria.map(item => (
                <li className="criteria-item" key={item.id}>
                  <span>{item.name}</span>
                  <button className="criteria-item__remove" type="button" aria-label={`Удалить критерий ${item.name}`} onClick={() => removeCriteria(item.id)}>×</button>
                </li>
              ))}
            </ul>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="penaltySelect">Понижающие коэффициенты</label>
            <select className="form-select" id="penaltySelect" defaultValue="0">
              <option value="0">0</option>
              <option value="0.1">0.1</option>
              <option value="0.25">0.25</option>
              <option value="0.5">0.5</option>
            </select>
          </div>

          <div className="form-actions">
            <button className="btn btn--ghost" type="button" onClick={() => navigate('/assignments')}>Отмена</button>
            <button className="btn btn--primary" type="submit" disabled={submitting}>{submitting ? 'Создание...' : 'Создать задание'}</button>
          </div>
        </aside>
      </form>
    </section>
  );
}

function TestConstructorPage({
  questions,
  setQuestions,
  showToast,
}: {
  questions: Question[];
  setQuestions: (questions: Question[]) => void;
  showToast: (message: string) => void;
}) {
  const navigate = useNavigate();
  const dragId = useRef<number | null>(null);

  const [timeLimitEnabled, setTimeLimitEnabled] = useState(true);
  const [timeLimit, setTimeLimit] = useState(30);
  const [timeUnit, setTimeUnit] = useState<'minutes' | 'hours'>('minutes');
  const [attempts, setAttempts] = useState('1');
  const [showResults, setShowResults] = useState(true);
  const [shuffleQuestions, setShuffleQuestions] = useState(false);
  const { assignmentId } = useParams();
  const numericAssignmentId = Number(assignmentId);

  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [questionsSaving, setQuestionsSaving] = useState(false);
  const [questionsError, setQuestionsError] = useState<string | null>(null);

  useEffect(() => {
    if (!numericAssignmentId || Number.isNaN(numericAssignmentId)) {
      setQuestionsError('Некорректный ID задания');
      return;
    }

    async function loadQuestions() {
      try {
        setQuestionsLoading(true);
        setQuestionsError(null);

        const backendQuestions = await getQuestions(numericAssignmentId);
        setQuestions(backendQuestions.map(fromBackendQuestion));
      } catch (error) {
        console.error(error);
        setQuestionsError('Не удалось загрузить вопросы');
      } finally {
        setQuestionsLoading(false);
      }
    }

    loadQuestions();
  }, [numericAssignmentId, setQuestions]);

  const createDefaultQuestion = (): Question => ({
    id: Date.now(),
    title: '',
    type: 'single',
    answer: '',
    options: [
      { id: Date.now() + 1, text: 'Вариант 1', isCorrect: false },
      { id: Date.now() + 2, text: 'Вариант 2', isCorrect: true },
      { id: Date.now() + 3, text: 'Вариант 3', isCorrect: false },
    ],
  });

  const addQuestion = () => {
    setQuestions([...questions, createDefaultQuestion()]);
    showToast('Вопрос добавлен');
  };

  const deleteQuestion = (id: number) => {
    if (!window.confirm('Удалить вопрос?')) return;

    setQuestions(questions.filter(question => question.id !== id));
    showToast('Вопрос удалён');
  };

  const updateQuestion = (questionId: number, patch: Partial<Question>) => {
    setQuestions(
      questions.map(question =>
        question.id === questionId ? { ...question, ...patch } : question
      )
    );
  };

  const changeQuestionType = (questionId: number, type: Question['type']) => {
    setQuestions(
      questions.map(question => {
        if (question.id !== questionId) return question;

        if (type === 'short') {
          return {
            ...question,
            type,
            options: [],
            answer: '',
          };
        }

        return {
          ...question,
          type,
          answer: '',
          options:
            question.options.length > 0
              ? question.options
              : [
                { id: Date.now() + 1, text: 'Вариант 1', isCorrect: true },
                { id: Date.now() + 2, text: 'Вариант 2', isCorrect: false },
                { id: Date.now() + 3, text: 'Вариант 3', isCorrect: false },
              ],
        };
      })
    );
  };

  const addOption = (questionId: number) => {
    setQuestions(
      questions.map(question => {
        if (question.id !== questionId) return question;

        return {
          ...question,
          options: [
            ...question.options,
            {
              id: Date.now(),
              text: `Вариант ${question.options.length + 1}`,
              isCorrect: false,
            },
          ],
        };
      })
    );
  };

  const updateOptionText = (
    questionId: number,
    optionId: number,
    text: string
  ) => {
    setQuestions(
      questions.map(question => {
        if (question.id !== questionId) return question;

        return {
          ...question,
          options: question.options.map(option =>
            option.id === optionId ? { ...option, text } : option
          ),
        };
      })
    );
  };

  const toggleCorrectOption = (questionId: number, optionId: number) => {
    setQuestions(
      questions.map(question => {
        if (question.id !== questionId) return question;

        if (question.type === 'single') {
          return {
            ...question,
            options: question.options.map(option => ({
              ...option,
              isCorrect: option.id === optionId,
            })),
          };
        }

        return {
          ...question,
          options: question.options.map(option =>
            option.id === optionId
              ? { ...option, isCorrect: !option.isCorrect }
              : option
          ),
        };
      })
    );
  };

  const moveQuestion = (targetId: number) => {
    if (dragId.current === null || dragId.current === targetId) return;

    const sourceIndex = questions.findIndex(
      question => question.id === dragId.current
    );
    const targetIndex = questions.findIndex(question => question.id === targetId);

    if (sourceIndex < 0 || targetIndex < 0) return;

    const nextQuestions = [...questions];
    const [moved] = nextQuestions.splice(sourceIndex, 1);
    nextQuestions.splice(targetIndex, 0, moved);

    setQuestions(nextQuestions);
  };

  const saveTest = async () => {
    if (!numericAssignmentId || Number.isNaN(numericAssignmentId)) {
      showToast('Некорректный ID задания');
      return;
    }

    try {
      setQuestionsSaving(true);

      const existingQuestions = await getQuestions(numericAssignmentId);

      await Promise.all(
        existingQuestions.map(question => deleteQuestionRequest(question.id))
      );

      for (let index = 0; index < questions.length; index += 1) {
        await createQuestion(
          numericAssignmentId,
          toBackendQuestion(questions[index], index + 1)
        );
      }

      const freshQuestions = await getQuestions(numericAssignmentId);
      setQuestions(freshQuestions.map(fromBackendQuestion));

      showToast(`Сохранено: ${questions.length} вопросов`);
      navigate('/assignments');
    } catch (error) {
      console.error(error);
      showToast('Ошибка при сохранении вопросов');
    } finally {
      setQuestionsSaving(false);
    }
  };

  if (questionsLoading) {
    return (
      <section className="page" aria-labelledby="constructor-title">
        <div className="page-header page-header--back">
          <button
            className="back-btn"
            aria-label="Назад"
            onClick={() => navigate('/assignments')}
          >
            ←
          </button>
          <h1 className="page-title" id="constructor-title">
            Конструктор теста
          </h1>
        </div>

        <p className="text-muted">Вопросы загружаются...</p>
      </section>
    );
  }

  if (questionsError) {
    return (
      <section className="page" aria-labelledby="constructor-title">
        <div className="page-header page-header--back">
          <button
            className="back-btn"
            aria-label="Назад"
            onClick={() => navigate('/assignments')}
          >
            ←
          </button>
          <h1 className="page-title" id="constructor-title">
            Конструктор теста
          </h1>
        </div>

        <p className="text-danger">{questionsError}</p>
      </section>
    );
  }

  return (
    <section className="page" aria-labelledby="constructor-title">
      <div className="page-header page-header--back">
        <button
          className="back-btn"
          aria-label="Назад"
          onClick={() => navigate('/assignments/create')}
        >
          ←
        </button>

        <h1 className="page-title" id="constructor-title">
          Конструктор теста
        </h1>
      </div>

      <div className="constructor-layout">
        <div className="constructor-main">
          <ul className="constructor-questions" aria-label="Список вопросов">
            {questions.map((question, index) => (
              <li
                className="constructor-card"
                draggable
                key={question.id}
                onDragStart={() => {
                  dragId.current = question.id;
                }}
                onDragOver={event => event.preventDefault()}
                onDrop={() => moveQuestion(question.id)}
                onDragEnd={() => {
                  dragId.current = null;
                }}
              >
                <div className="constructor-card__header">
                  <div className="constructor-card__title-wrap">
                    <span className="constructor-card__drag" aria-hidden="true">
                      ☰
                    </span>

                    <span className="constructor-card__title">
                      Вопрос {index + 1}
                    </span>
                  </div>

                  <div className="constructor-card__actions">
                    <select
                      className="constructor-type-select"
                      value={question.type}
                      onChange={event =>
                        changeQuestionType(
                          question.id,
                          event.target.value as Question['type']
                        )
                      }
                      aria-label="Тип вопроса"
                    >
                      <option value="single">Один ответ</option>
                      <option value="multiple">Несколько ответов</option>
                      <option value="short">Краткий ответ</option>
                    </select>

                    <button
                      className="icon-btn icon-btn--danger"
                      type="button"
                      aria-label="Удалить вопрос"
                      onClick={() => deleteQuestion(question.id)}
                    >
                      🗑
                    </button>
                  </div>
                </div>

                <input
                  className="form-input constructor-question-input"
                  value={question.title}
                  onChange={event =>
                    updateQuestion(question.id, {
                      title: event.target.value,
                    })
                  }
                  placeholder="Введите вопрос..."
                />

                {question.type === 'short' ? (
                  <div className="constructor-short-answer">
                    <label className="constructor-label">
                      Правильный ответ
                    </label>

                    <input
                      className="form-input constructor-answer-input"
                      value={question.answer}
                      onChange={event =>
                        updateQuestion(question.id, {
                          answer: event.target.value,
                        })
                      }
                      placeholder="Введите ответ"
                    />
                  </div>
                ) : (
                  <div className="constructor-options">
                    <span className="constructor-label">Варианты ответа</span>

                    {question.options.map(option => (
                      <label className="constructor-option" key={option.id}>
                        <input
                          type={question.type === 'single' ? 'radio' : 'checkbox'}
                          name={`question-${question.id}`}
                          checked={option.isCorrect}
                          onChange={() =>
                            toggleCorrectOption(question.id, option.id)
                          }
                        />

                        <input
                          className="form-input constructor-option-input"
                          value={option.text}
                          onChange={event =>
                            updateOptionText(
                              question.id,
                              option.id,
                              event.target.value
                            )
                          }
                          placeholder="Введите вариант"
                        />
                      </label>
                    ))}

                    <button
                      className="constructor-add-option"
                      type="button"
                      onClick={() => addOption(question.id)}
                    >
                      + Добавить вариант
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>

          <button
            className="constructor-add-question"
            type="button"
            onClick={addQuestion}
          >
            + Добавить вопрос
          </button>
        </div>

        <aside className="constructor-settings" aria-label="Настройки конструктора">
          <h2 className="section-title">Настройки</h2>

          <div className="form-group">
            <div className="toggle-row">
              <label className="form-label" htmlFor="constrTimeLimitToggle">
                Ограничение по времени
              </label>

              <label className="toggle">
                <input
                  type="checkbox"
                  id="constrTimeLimitToggle"
                  className="toggle__input"
                  checked={timeLimitEnabled}
                  onChange={event => setTimeLimitEnabled(event.target.checked)}
                />
                <span className="toggle__slider" />
              </label>
            </div>

            {timeLimitEnabled ? (
              <div className="time-limit-row">
                <input
                  type="number"
                  className="form-input"
                  value={timeLimit}
                  min="1"
                  onChange={event => setTimeLimit(Number(event.target.value))}
                />

                <select
                  className="form-select"
                  value={timeUnit}
                  onChange={event =>
                    setTimeUnit(event.target.value as 'minutes' | 'hours')
                  }
                >
                  <option value="minutes">минут</option>
                  <option value="hours">часов</option>
                </select>
              </div>
            ) : null}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="attemptsSelect">
              Количество попыток
            </label>

            <select
              className="form-select"
              id="attemptsSelect"
              value={attempts}
              onChange={event => setAttempts(event.target.value)}
            >
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="unlimited">Без ограничений</option>
            </select>
          </div>

          <div className="form-group">
            <div className="toggle-row">
              <label className="form-label" htmlFor="showResultsToggle">
                Показывать результаты
                <br />
                сразу после отправки
              </label>

              <label className="toggle">
                <input
                  type="checkbox"
                  id="showResultsToggle"
                  className="toggle__input"
                  checked={showResults}
                  onChange={event => setShowResults(event.target.checked)}
                />
                <span className="toggle__slider" />
              </label>
            </div>
          </div>

          <div className="form-group">
            <div className="toggle-row">
              <label className="form-label" htmlFor="shuffleToggle">
                Перемешивать вопросы
              </label>

              <label className="toggle">
                <input
                  type="checkbox"
                  id="shuffleToggle"
                  className="toggle__input"
                  checked={shuffleQuestions}
                  onChange={event => setShuffleQuestions(event.target.checked)}
                />
                <span className="toggle__slider" />
              </label>
            </div>
          </div>

          <div className="constructor-settings__actions">
            <button
              className="btn btn--ghost"
              type="button"
              onClick={() => navigate('/assignments/create')}
            >
              Отмена
            </button>

            <button
              className="btn btn--primary"
              type="button"
              onClick={saveTest}
              disabled={questionsSaving}
            >
              {questionsSaving ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}

type ReviewRow = {
  submission: SubmissionOut;
  assignment: AssignmentOut;
};

function ReviewPage() {
  const navigate = useNavigate();

  const [rows, setRows] = useState<ReviewRow[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'late'>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('ru-RU');

  const getAiScore = (submission: SubmissionOut) => {
    const aiScore = submission.grading.ai?.score;

    if (aiScore === undefined || aiScore === null) {
      return '—';
    }

    return aiScore;
  };

  const getTeacherScore = (submission: SubmissionOut) => {
    return submission.grading.final?.score ?? '—';
  };

  const getStudentName = (studentId: number) => {
    return `Студент ${studentId}`;
  };

  useEffect(() => {
    async function loadReviewSubmissions() {
      try {
        setIsLoading(true);
        setError(null);

        const assignments = await getAssignments(defaultApiContext.widgetId);

        const result = await Promise.all(
          assignments.map(async assignment => {
            const submissions = await getAssignmentSubmissions(assignment.id);

            return submissions.map(submission => ({
              submission,
              assignment,
            }));
          })
        );

        setRows(result.flat());
      } catch (error) {
        console.error(error);
        setError('Не удалось загрузить работы на проверку');
      } finally {
        setIsLoading(false);
      }
    }

    loadReviewSubmissions();
  }, []);

  const lateRows = rows.filter(row => row.submission.is_late);
  const visibleRows = activeTab === 'late' ? lateRows : rows;

  return (
    <section className="page" aria-labelledby="review-title">
      <h1 className="page-title" id="review-title">
        На проверку
      </h1>

      <div className="review-tabs">
        <button
          className={`review-tab${activeTab === 'all' ? ' review-tab--active' : ''}`}
          type="button"
          onClick={() => setActiveTab('all')}
        >
          Все ({rows.length})
        </button>

        <button
          className={`review-tab${activeTab === 'late' ? ' review-tab--active' : ''}`}
          type="button"
          onClick={() => setActiveTab('late')}
        >
          Просроченные ({lateRows.length})
        </button>
      </div>

      {isLoading ? <p className="text-muted">Работы загружаются...</p> : null}

      {error ? <p className="text-danger">{error}</p> : null}

      {!isLoading && !error && visibleRows.length === 0 ? (
        <p className="text-muted">Работ на проверку пока нет.</p>
      ) : null}

      {visibleRows.length > 0 ? (
        <div className="review-table-wrap">
          <table className="review-table">
            <thead>
              <tr>
                <th>ФИО</th>
                <th>Работа</th>
                <th>Дата сдачи</th>
                <th>Д/Д</th>
                <th>Критерии</th>
                <th>Оценка ИИ</th>
                <th>Оценка преп.</th>
                <th>Действие</th>
              </tr>
            </thead>

            <tbody>
              {visibleRows.map(({ submission, assignment }) => (
                <tr key={submission.id}>
                  <td>{getStudentName(submission.student_user_id)}</td>

                  <td>{assignment.title}</td>

                  <td>{formatDate(submission.submitted_at)}</td>

                  <td>
                    {submission.is_late ? (
                      <span className="text-danger">Опоздание</span>
                    ) : (
                      '—'
                    )}
                  </td>

                  <td>
                    {submission.type === 'homework'
                      ? 'Домашняя работа'
                      : 'Тест'}
                  </td>

                  <td>{getAiScore(submission)}</td>

                  <td>{getTeacherScore(submission)}</td>

                  <td>
                    <button
                      className="btn btn--outline btn--sm"
                      type="button"
                      onClick={() => navigate(`/review/${submission.id}`)}
                    >
                      Открыть
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}

function ReviewSubmissionPage({
  showToast,
}: {
  showToast: (message: string) => void;
}) {
  const navigate = useNavigate();
  const { submissionId } = useParams();

  const [submission, setSubmission] = useState<SubmissionOut | null>(null);
  const [assignment, setAssignment] = useState<AssignmentOut | null>(null);
  const [score, setScore] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGrading, setIsGrading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const formatDateTime = (date: string) =>
    new Date(date).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const loadSubmission = async () => {
    if (!submissionId) return;

    try {
      setIsLoading(true);
      setError(null);

      const loadedSubmission = await getSubmission(submissionId);
      const assignments = await getAssignments(defaultApiContext.widgetId);
      const currentAssignment =
        assignments.find(item => item.id === loadedSubmission.assignment_id) ??
        null;

      setSubmission(loadedSubmission);
      setAssignment(currentAssignment);

      if (loadedSubmission.grading.final?.score !== undefined) {
        setScore(String(loadedSubmission.grading.final.score));
      }

      if (loadedSubmission.grading.final?.feedback) {
        setFeedback(loadedSubmission.grading.final.feedback);
      }
    } catch (error) {
      console.error(error);
      setError('Не удалось загрузить работу');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSubmission();
  }, [submissionId]);

  const submitTeacherGrade = async () => {
    if (!submissionId) return;

    const numericScore = Number(score);

    if (!Number.isFinite(numericScore)) {
      showToast('Введите корректную оценку');
      return;
    }

    try {
      setIsGrading(true);
      setSuccessMessage(null);

      const updated = await gradeSubmission(submissionId, {
        accept_ai: false,
        score: numericScore,
        feedback: feedback.trim() || null,
      });

      setSubmission(updated);
      dispatchWidgetUpdated({ event: 'submission_graded', submissionId });
      setSuccessMessage('Оценка успешно отправлена!');
      showToast('Оценка успешно отправлена!');
    } catch (error) {
      console.error(error);
      showToast('Не удалось отправить оценку');
    } finally {
      setIsGrading(false);
    }
  };

  const acceptAiGrade = async () => {
    if (!submissionId) return;

    try {
      setIsGrading(true);
      setSuccessMessage(null);

      const updated = await gradeSubmission(submissionId, {
        accept_ai: true,
      });

      setSubmission(updated);
      dispatchWidgetUpdated({ event: 'ai_grade_accepted', submissionId });
      setScore(String(updated.grading.final?.score ?? ''));
      setFeedback(updated.grading.final?.feedback ?? '');
      setSuccessMessage('Оценка ИИ подтверждена!');
      showToast('Оценка ИИ подтверждена!');
    } catch (error) {
      console.error(error);
      showToast('Не удалось подтвердить оценку ИИ');
    } finally {
      setIsGrading(false);
    }
  };

  if (isLoading) {
    return (
      <section className="page">
        <p className="text-muted">Работа загружается...</p>
      </section>
    );
  }

  if (error || !submission) {
    return (
      <section className="page">
        <button
          className="back-btn"
          type="button"
          onClick={() => navigate('/review')}
        >
          ←
        </button>

        <p className="text-danger">{error ?? 'Работа не найдена'}</p>
      </section>
    );
  }

  const ai = submission.grading.ai;
  const final = submission.grading.final;

  const aiScore = ai?.score ?? null;
  const teacherScore = score ? Number(score) : null;
  const hasBigScoreDifference =
    aiScore !== null &&
    teacherScore !== null &&
    Math.abs(aiScore - teacherScore) >= 20;

  const textAnswer =
    submission.payload.markdown || submission.payload.text || 'Ответ не предоставлен';

  const attachments = submission.payload.attachments ?? [];

  return (
    <section className="page review-detail-page" aria-labelledby="review-detail-title">
      <div className="review-detail-header">
        <button
          className="back-btn"
          type="button"
          onClick={() => navigate('/review')}
          aria-label="Назад"
        >
          ←
        </button>

        <div>
          <h1 className="page-title" id="review-detail-title">
            Проверка работы
          </h1>

          <p className="text-muted">
            {`Студент ${submission.student_user_id}`} —{' '}
            {assignment?.title ?? `Задание ${submission.assignment_id}`}
          </p>
        </div>

        <p className="text-muted">
          Сдано: {formatDateTime(submission.submitted_at)}
        </p>

        {submission.is_late ? (
          <p className="text-danger">Просрочено</p>
        ) : null}

        <button
          className="btn btn--primary"
          type="button"
          onClick={submitTeacherGrade}
          disabled={isGrading}
        >
          {isGrading ? 'Отправка...' : 'Оценить'}
        </button>
      </div>

      {successMessage ? (
        <div className="review-success">
          {successMessage}
        </div>
      ) : null}

      {hasBigScoreDifference ? (
        <div className="review-warning">
          <strong>Значительное расхождение в оценках</strong>
          <p>
            Оценка преподавателя заметно отличается от оценки ИИ.
            Рекомендуется перепроверить работу перед подтверждением.
          </p>
        </div>
      ) : null}

      <div className="review-detail-layout">
        <article className="review-card">
          <h2 className="section-title">Ответ студента</h2>

          {attachments.length > 0 ? (
            <div className="review-attachments">
              {attachments.map(attachment => (
                <div className="review-attachment" key={attachment.s3_key}>
                  <span>📄 {attachment.filename}</span>
                  <span className="text-muted">
                    {(attachment.size / 1024).toFixed(1)} КБ
                  </span>
                </div>
              ))}
            </div>
          ) : null}

          <div className="student-answer">
            <h3>Текст ответа</h3>
            <p>{textAnswer}</p>
          </div>
        </article>

        <aside className="review-side">
          <article className="review-card">
            <h2 className="section-title">Анализ ИИ</h2>

            {ai ? (
              <>
                <div className="ai-score-box">
                  <span>☆ Оценка ИИ</span>
                  <strong>{ai.score}</strong>
                </div>

                <h3 className="review-subtitle">Комментарий ИИ</h3>

                <div className="ai-feedback">
                  {ai.feedback}
                </div>

                {ai.rubric_breakdown.length > 0 ? (
                  <div className="ai-rubric">
                    {ai.rubric_breakdown.map((item, index) => (
                      <div className="ai-rubric-item" key={`${item.criterion}-${index}`}>
                        <strong>{item.criterion}</strong>
                        <span>
                          {item.points}/{item.max_points}
                        </span>
                        <p>{item.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : null}

                {!final ? (
                  <button
                    className="btn btn--outline"
                    type="button"
                    onClick={acceptAiGrade}
                    disabled={isGrading}
                  >
                    Подтвердить оценку ИИ
                  </button>
                ) : null}
              </>
            ) : (
              <p className="text-muted">
                ИИ-анализ ещё не готов. Проверь, что worker запущен и в backend указан Gemini API key.
              </p>
            )}
          </article>

          <article className="review-card">
            <h2 className="section-title">Оценка преподавателя</h2>

            <label className="form-label" htmlFor="teacherScore">
              Оценка (0–100)
            </label>

            <input
              id="teacherScore"
              className="form-input"
              type="number"
              min="0"
              max="100"
              value={score}
              onChange={event => setScore(event.target.value)}
              placeholder="Введите оценку"
            />

            <label className="form-label" htmlFor="teacherFeedback">
              Обратная связь
            </label>

            <textarea
              id="teacherFeedback"
              className="form-textarea"
              value={feedback}
              onChange={event => setFeedback(event.target.value)}
              placeholder="Оставьте обратную связь..."
            />

            <button
              className="btn btn--primary"
              type="button"
              onClick={submitTeacherGrade}
              disabled={isGrading}
            >
              {isGrading ? 'Отправка...' : 'Отправить оценку'}
            </button>
          </article>
        </aside>
      </div>
    </section>
  );
}

function WorksTable({ rows, mode }: { rows: typeof reviewWorks; mode: 'review' | 'archive' }) {
  return (
    <div className="table-wrapper" role="region" aria-label={mode === 'review' ? 'Работы на проверку' : 'Архив работ'}>
      <table className="data-table" aria-label={mode === 'review' ? 'Список работ' : 'Архивные работы'}>
        <thead>
          <tr>
            <th scope="col">ФИО</th>
            <th scope="col">Работа</th>
            <th scope="col">Дата сдачи</th>
            {mode === 'review' ? <th scope="col">Д/Д</th> : null}
            {mode === 'review' ? <th scope="col">Критерии</th> : null}
            <th scope="col">Оценка ИИ</th>
            <th scope="col">Оценка преп.</th>
            <th scope="col">Действие</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.id} className={row.selected ? 'table-row--selected' : undefined}>
              <td data-label="ФИО">{row.student}</td>
              <td data-label="Работа">{row.work}</td>
              <td data-label="Дата сдачи">{row.submittedAt}</td>
              {mode === 'review' ? <td data-label="Д/Д">{row.delay !== '—' ? <span className="text-danger">{row.delay}</span> : '—'}</td> : null}
              {mode === 'review' ? <td data-label="Критерии">{row.criteria}</td> : null}
              <td data-label="Оценка ИИ">{row.aiScore}</td>
              <td data-label="Оценка преп.">{row.teacherScore}</td>
              <td data-label="Действие"><button className="btn btn--outline btn--sm">Открыть</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ArchivePage() {
  return (
    <section className="page" aria-labelledby="archive-title">
      <div className="page-header"><h1 className="page-title" id="archive-title">Архив работ</h1></div>
      <div className="archive-filters" role="search" aria-label="Фильтры архива">
        <select className="form-select form-select--filter" aria-label="Фильтр по заданиям"><option>Все задания</option><option>Задание №1</option><option>Задание №2</option></select>
        <select className="form-select form-select--filter" aria-label="Фильтр по группам"><option>Все группы</option><option>Группа А</option><option>Группа Б</option></select>
        <button className="form-select form-select--filter date-picker-btn" aria-label="Выбрать период">01.02.2026 — 31.05.2026</button>
        <div className="search-wrap"><span className="search-icon" aria-hidden="true">⌕</span><input type="search" className="form-input search-input" placeholder="Поиск..." aria-label="Поиск" /></div>
      </div>
      <WorksTable rows={reviewWorks} mode="archive" />
      <nav className="pagination" aria-label="Пагинация">
        <button className="pagination__btn" aria-label="Предыдущая страница">‹</button>
        <button className="pagination__btn pagination__btn--active" aria-current="page" aria-label="Страница 1">1</button>
        <button className="pagination__btn" aria-label="Страница 2">2</button>
        <button className="pagination__btn" aria-label="Страница 3">3</button>
        <span className="pagination__dots">…</span>
        <button className="pagination__btn" aria-label="Страница 8">8</button>
        <button className="pagination__btn" aria-label="Следующая страница">›</button>
      </nav>
    </section>
  );
}

function MessagesPage() {
  const [conversations, setConversations] = useState<ConversationOut[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<number | null>(
    null
  );
  const [messages, setMessages] = useState<MessageOut[]>([]);
  const [messageText, setMessageText] = useState('');
  const [isLoadingConversations, setIsLoadingConversations] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const currentUserId = defaultApiContext.userId;

  const getOtherUserId = (conversation: ConversationOut) => {
    return conversation.user1_id === currentUserId
      ? conversation.user2_id
      : conversation.user1_id;
  };

  const getConversationName = (conversation: ConversationOut) => {
    const otherUserId = getOtherUserId(conversation);
    return `Пользователь ${otherUserId}`;
  };

  const formatMessageTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const loadConversations = async () => {
    try {
      setIsLoadingConversations(true);
      setChatError(null);

      let data = await listConversations();

      if (data.length === 0) {
        const demoConversation = await createConversation(2);
        data = [demoConversation];
      }

      setConversations(data);
      setActiveConversationId(prevId => prevId ?? data[0]?.id ?? null);
    } catch (error) {
      console.error(error);
      setChatError('Не удалось загрузить переписки');
    } finally {
      setIsLoadingConversations(false);
    }
  };

  const loadMessages = async (conversationId: number) => {
    try {
      setIsLoadingMessages(true);
      setChatError(null);

      const data = await getConversationMessages(conversationId);

      setMessages([...data].reverse());
    } catch (error) {
      console.error(error);
      setChatError('Не удалось загрузить сообщения');
    } finally {
      setIsLoadingMessages(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (!activeConversationId) return;

    loadMessages(activeConversationId);
  }, [activeConversationId]);

  const activeConversation = conversations.find(
    conversation => conversation.id === activeConversationId
  );

  const handleSendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const text = messageText.trim();

    if (!text || !activeConversationId) return;

    try {
      const createdMessage = await sendConversationMessage(
        activeConversationId,
        text
      );

      setMessages(prevMessages => [...prevMessages, createdMessage]);
      setMessageText('');

      const freshConversations = await listConversations();
      setConversations(freshConversations);
    } catch (error) {
      console.error(error);
      setChatError('Не удалось отправить сообщение');
    }
  };

  return (
    <section className="page page--messages" aria-labelledby="messages-title">
      <div className="messages-page">
        <aside className="messages-conversations" aria-label="Список переписок">
          <h1 className="page-title messages-title" id="messages-title">
            Сообщения
          </h1>

          {isLoadingConversations ? (
            <p className="text-muted">Переписки загружаются...</p>
          ) : null}

          {chatError ? <p className="text-danger">{chatError}</p> : null}

          <ul className="conversations-list" role="list">
            {conversations.map(conversation => (
              <li key={conversation.id}>
                <button
                  className={`conversation-card${conversation.id === activeConversationId
                    ? ' conversation-card--active'
                    : ''
                    }`}
                  type="button"
                  onClick={() => setActiveConversationId(conversation.id)}
                >
                  <span className="conversation-card__avatar" aria-hidden="true">
                    <UserAvatarIcon className="conversation-card__avatar-icon" />
                  </span>

                  <span className="conversation-card__content">
                    <span className="conversation-card__header">
                      <span className="conversation-card__name">
                        {getConversationName(conversation)}
                      </span>

                      <span className="conversation-card__time">
                        {conversation.last_message
                          ? formatMessageTime(conversation.last_message.created_at)
                          : '—'}
                      </span>
                    </span>

                    <span className="conversation-card__preview">
                      {conversation.last_message?.text ?? 'Сообщений пока нет'}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <div className="chat-panel">
          <header className="chat-header">
            <h2 className="chat-header__name">
              {activeConversation
                ? getConversationName(activeConversation)
                : 'Выберите переписку'}
            </h2>

            <p className="chat-header__subject">Тема обращения</p>
          </header>

          <div className="chat-body" aria-label="Переписка">
            <div className="chat-date-divider">
              <span>Сегодня</span>
            </div>

            {isLoadingMessages ? (
              <p className="text-muted">Сообщения загружаются...</p>
            ) : null}

            {!isLoadingMessages && messages.length === 0 ? (
              <p className="text-muted">Сообщений пока нет.</p>
            ) : null}

            {messages.map(message => {
              const isTeacher = message.sender_id === currentUserId;

              return (
                <div
                  className={`chat-message ${isTeacher ? 'chat-message--teacher' : 'chat-message--student'
                    }`}
                  key={message.id}
                >
                  {!isTeacher ? (
                    <span className="chat-message__avatar" aria-hidden="true">
                      <UserAvatarIcon className="chat-message__avatar-icon" />
                    </span>
                  ) : null}

                  <div className="chat-message__content">
                    <span className="chat-message__time">
                      {formatMessageTime(message.created_at)}
                    </span>

                    <div className="chat-message__bubble">{message.text}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <form className="chat-form" onSubmit={handleSendMessage}>
            <button
              className="chat-form__attach"
              type="button"
              aria-label="Прикрепить файл"
            >
              📎
            </button>

            <input
              className="chat-form__input"
              value={messageText}
              onChange={event => setMessageText(event.target.value)}
              placeholder="Введите сообщение..."
              aria-label="Введите сообщение"
              disabled={!activeConversationId}
            />

            <button
              className="chat-form__send"
              type="submit"
              aria-label="Отправить сообщение"
              disabled={!activeConversationId || !messageText.trim()}
            >
              ➤
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

function PlaceholderPage({ title, text }: { title: string; text: string }) {
  return (
    <section className="page" aria-labelledby={`${title}-title`}>
      <div className="page-header"><h1 className="page-title" id={`${title}-title`}>{title}</h1></div>
      <p className="text-muted">{text}</p>
    </section>
  );
}


export default function App() {

  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [criteria, setCriteria] = useState<Criteria[]>([]);
  const mainRef = useRef<HTMLElement | null>(null);
  const [apiAssignments, setApiAssignments] = useState<AssignmentOut[]>([]);
  const [assignmentsLoading, setAssignmentsLoading] = useState(false);
  const [assignmentsError, setAssignmentsError] = useState<string | null>(null);

  const isStudentArea = location.pathname.startsWith('/student');
  const { session } = useAuth();

  async function handleDeleteAssignment(assignmentId: number) {
    if (!confirm('Удалить задание?')) return;

    try {
      await deleteAssignment(assignmentId);

      const freshAssignments = await getAssignments(defaultApiContext.widgetId);
      setApiAssignments(freshAssignments);

      dispatchWidgetUpdated({ event: 'assignment_deleted', assignmentId });
      showToast('Задание удалено');
    } catch (error) {
      console.error(error);
      showToast('Ошибка при удалении задания');
    }
  }

  async function handleCreateAssignment(data: CreateAssignmentFormData) {
    const deadline = data.deadlineDate
      ? new Date(`${data.deadlineDate}T${data.deadlineTime || '12:00'}`).toISOString()
      : null;

    const payload = {
      title: data.title,
      description: data.description,
      type: mapTaskTypeToBackend(data.taskType),
      deadline,
      allow_late_submissions: false,
      max_attempts: data.taskType === 'test' ? 1 : null,
      final_score_strategy: 'best' as const,
      max_score: 100,
    };

    const created = await createAssignment(defaultApiContext.widgetId, payload);

    const freshAssignments = await getAssignments(defaultApiContext.widgetId);
    setApiAssignments(freshAssignments);

    dispatchWidgetUpdated({ event: 'assignment_created', assignmentId: created.assignment.id });
    return created.assignment;
  }

  const showToast = (message: string) => {
    setToast(message);
  };

  const isLoginPage = location.pathname === '/login';

  if (isLoginPage) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (
    session.user.role === 'student' &&
    !isStudentArea
  ) {
    return <Navigate to="/student" replace />;
  }

  if (
    session.user.role === 'teacher' &&
    isStudentArea
  ) {
    return <Navigate to="/" replace />;
  }

  useEffect(() => {
    async function loadAssignments() {
      if (isStudentArea) return;

      try {
        setAssignmentsLoading(true);
        setAssignmentsError(null);

        await createWidget();

        const assignments = await getAssignments(defaultApiContext.widgetId);
        setApiAssignments(assignments);
      } catch (error) {
        console.error(error);
        setAssignmentsError('Не удалось загрузить задания из backend');
      } finally {
        setAssignmentsLoading(false);
      }
    }

    loadAssignments();
  }, [isStudentArea]);

  useEffect(() => {
    if (!toast) return undefined;

    const timeout = window.setTimeout(() => setToast(''), 3000);

    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    setSidebarOpen(false);
    mainRef.current?.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : '';

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false);
    };

    document.addEventListener('keydown', closeOnEscape);

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [sidebarOpen]);

  if (isStudentArea) {
    return (
      <>
        <Routes>
          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<StudentDashboardPage />} />

            <Route path="assignments" element={<StudentAssignmentsPage />} />
            <Route path="assignments/:assignmentId" element={<StudentAssignmentPage />} />
            <Route path="assignments/:assignmentId/test" element={<StudentTestPage />} />

            <Route path="archive" element={<StudentArchivePage />} />

            <Route
              path="archive/:submissionId"
              element={<StudentSubmissionDetailsPage />}
            />
            <Route
              path="submissions/:submissionId/checking"
              element={<StudentAiCheckingPage />}
            />
            <Route path="messages" element={<StudentMessagesPage />} />
            <Route path="teachers" element={<StudentTeachersPage />} />
            <Route path="settings" element={<StudentSettingsPage />} />
          </Route>
        </Routes>

        <Toast message={toast} />
      </>
    );
  }

  return (
    <div className="app-layout" id="app">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <MobileHeader
        open={sidebarOpen}
        onToggle={() => setSidebarOpen(open => !open)}
      />

      <main className="main-content" id="mainContent" role="main" ref={mainRef}>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route
            path="/assignments"
            element={
              <AssignmentsPage
                assignments={apiAssignments}
                isLoading={assignmentsLoading}
                error={assignmentsError}
                onDelete={handleDeleteAssignment}
              />
            }
          />

          <Route
            path="/assignments/create"
            element={
              <CreateAssignmentPage
                criteria={criteria}
                setCriteria={setCriteria}
                questionCount={questions.length}
                showToast={showToast}
                onCreated={handleCreateAssignment}
              />
            }
          />

          <Route
            path="/assignments/:assignmentId/constructor"
            element={
              <TestConstructorPage
                questions={questions}
                setQuestions={setQuestions}
                showToast={showToast}
              />
            }
          />

          <Route path="/review" element={<ReviewPage />} />

          <Route
            path="/review/:submissionId"
            element={<ReviewSubmissionPage showToast={showToast} />}
          />

          <Route path="/archive" element={<ArchivePage />} />
          <Route path="/messages" element={<MessagesPage />} />

          <Route
            path="/students"
            element={
              <PlaceholderPage
                title="Студенты"
                text="Список студентов появится здесь."
              />
            }
          />

          <Route
            path="/settings"
            element={
              <PlaceholderPage
                title="Настройки"
                text="Настройки профиля и платформы."
              />
            }
          />
        </Routes>
      </main>

      <Toast message={toast} />
    </div>
  );
}

