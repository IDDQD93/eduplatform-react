import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { ComponentType,} from 'react';
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { assignments, initialQuestions, mockApi, reviewWorks } from './data';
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
import {
  createAssignment,
  deleteAssignment,
  getAssignments,
  type AssignmentOut,
} from "./api/assignments";
import { defaultApiContext } from "./api/client";
import { mapTaskTypeToBackend } from "./utils/assignmentMappers";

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
            <span className="user-name">Фамилия И. О.</span>
            <span className="user-role">Преподаватель</span>
          </div>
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
          <h1 className="page-title" id="assignments-title">Задания</h1>
          <button
            className="btn btn--primary"
            onClick={() => navigate("/assignments/create")}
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
        <h1 className="page-title" id="assignments-title">Задания</h1>
        <button
          className="btn btn--primary"
          onClick={() => navigate("/assignments/create")}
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
                  className={`badge ${assignment.type === "test" ? "badge--blue" : "badge--gray"
                    }`}
                >
                  {assignment.type === "test" ? "Тест" : "Файл"}
                </span>
              </div>

              <div className="assignment-card__meta">
                <span className="text-muted">
                  Дедлайн:{" "}
                  {assignment.deadline
                    ? new Date(assignment.deadline).toLocaleDateString("ru-RU")
                    : "—"}
                </span>

                <span className="text-muted">
                  Макс. балл: {assignment.max_score}
                </span>
              </div>

              <div className="assignment-card__actions">
                <button className="btn btn--outline btn--sm">
                  Редактировать
                </button>
                <button
                  className="btn btn--outline btn--sm btn--danger"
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

      await onCreated({
        title,
        description,
        taskType,
        deadlineDate,
        deadlineTime,
      });

      showToast('Задание успешно создано!');
      navigate('/assignments');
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
              <p className="text-muted">Количество вопросов: <strong>{questionCount}</strong></p>
              <button className="btn btn--outline" type="button" onClick={() => navigate('/assignments/constructor')}>Открыть конструктор</button>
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
            <button className="btn btn--primary" type="submit" disabled={submitting}>{submitting ? 'Создание...' : 'Создать задание TEST'}</button>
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

  const addQuestion = () => {
    setQuestions([...questions, { id: Date.now(), title: 'Новый вопрос', type: 'Тестовый ответ' }]);
    showToast('Вопрос добавлен');
  };

  const deleteQuestion = (id: number) => {
    if (!window.confirm('Удалить вопрос?')) return;
    setQuestions(questions.filter(question => question.id !== id));
    showToast('Вопрос удалён');
  };

  const moveQuestion = (targetId: number) => {
    if (dragId.current === null || dragId.current === targetId) return;

    const sourceIndex = questions.findIndex(question => question.id === dragId.current);
    const targetIndex = questions.findIndex(question => question.id === targetId);
    if (sourceIndex < 0 || targetIndex < 0) return;

    const nextQuestions = [...questions];
    const [moved] = nextQuestions.splice(sourceIndex, 1);
    nextQuestions.splice(targetIndex, 0, moved);
    setQuestions(nextQuestions);
  };

  return (
    <section className="page" aria-labelledby="constructor-title">
      <div className="page-header page-header--back">
        <button className="back-btn" aria-label="Назад" onClick={() => navigate('/assignments/create')}>‹</button>
        <h1 className="page-title" id="constructor-title">Конструктор теста</h1>
      </div>

      <div className="create-layout">
        <div className="create-layout__main">
          <ul className="questions-list" aria-label="Список вопросов">
            {questions.map((question, index) => (
              <li
                className="question-item"
                draggable
                key={question.id}
                onDragStart={() => { dragId.current = question.id; }}
                onDragOver={event => event.preventDefault()}
                onDrop={() => moveQuestion(question.id)}
                onDragEnd={() => { dragId.current = null; }}
              >
                <span className="question-item__drag" aria-hidden="true">☰</span>
                <div className="question-item__content">
                  <span className="question-item__title">{index + 1}. {question.title}</span>
                  <span className="question-item__type text-muted">{question.type}</span>
                </div>
                <div className="question-item__actions">
                  <button className="icon-btn" aria-label="Редактировать вопрос" onClick={() => showToast('Редактирование вопроса (в разработке)')}>✎</button>
                  <button className="icon-btn icon-btn--danger" aria-label="Удалить вопрос" onClick={() => deleteQuestion(question.id)}>🗑</button>
                </div>
              </li>
            ))}
          </ul>
          <button className="btn-add-question" onClick={addQuestion}>+ Добавить вопрос</button>
        </div>

        <aside className="create-layout__aside" aria-label="Настройки конструктора">
          <h2 className="section-title">Настройки</h2>
          <div className="form-group">
            <div className="toggle-row">
              <label className="form-label" htmlFor="constrTimeLimitToggle">Ограничение по времени</label>
              <label className="toggle">
                <input type="checkbox" id="constrTimeLimitToggle" className="toggle__input" defaultChecked />
                <span className="toggle__slider" />
              </label>
            </div>
            <div className="time-limit-row">
              <input type="number" className="form-input" defaultValue="30" min="1" />
              <select className="form-select" defaultValue="минут"><option>минут</option><option>часов</option></select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="attemptsSelect">Количество попыток</label>
            <select className="form-select" id="attemptsSelect" defaultValue="1"><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="unlimited">Без ограничений</option></select>
          </div>
          <div className="form-group">
            <div className="toggle-row">
              <label className="form-label" htmlFor="showResultsToggle">Показывать результаты<br />сразу после отправки</label>
              <label className="toggle"><input type="checkbox" id="showResultsToggle" className="toggle__input" defaultChecked /><span className="toggle__slider" /></label>
            </div>
          </div>
          <div className="form-group">
            <div className="toggle-row">
              <label className="form-label" htmlFor="shuffleToggle">Перемешивать вопросы</label>
              <label className="toggle"><input type="checkbox" id="shuffleToggle" className="toggle__input" /><span className="toggle__slider" /></label>
            </div>
          </div>
          <div className="form-actions">
            <button className="btn btn--ghost" onClick={() => navigate('/assignments/create')}>Отмена</button>
            <button className="btn btn--primary" onClick={() => { showToast(`Сохранено: ${questions.length} вопросов`); navigate('/assignments/create'); }}>Сохранить</button>
          </div>
        </aside>
      </div>
    </section>
  );
}

function ReviewPage() {
  const [activeTab, setActiveTab] = useState<'all' | 'overdue'>('all');
  const rows = useMemo(() => activeTab === 'overdue' ? reviewWorks.filter(row => row.delay !== '—') : reviewWorks, [activeTab]);

  return (
    <section className="page" aria-labelledby="review-title">
      <div className="page-header"><h1 className="page-title" id="review-title">На проверку</h1></div>
      <div className="tabs" role="tablist" aria-label="Фильтр работ">
        <button className={`tab${activeTab === 'all' ? ' tab--active' : ''}`} role="tab" aria-selected={activeTab === 'all'} onClick={() => setActiveTab('all')}>Все (12)</button>
        <button className={`tab${activeTab === 'overdue' ? ' tab--active' : ''}`} role="tab" aria-selected={activeTab === 'overdue'} onClick={() => setActiveTab('overdue')}>Просроченные (2)</button>
        <button className="filter-btn" aria-label="Фильтр">⌕</button>
      </div>
      <WorksTable rows={rows} mode="review" />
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
  return (
    <section className="page" aria-labelledby="messages-title">
      <div className="messages-layout">
        <div className="messages-sidebar">
          <h1 className="page-title" id="messages-title">Сообщения</h1>

          <ul className="conversations-list" role="list" aria-label="Список переписок">
            {['10:30', 'Вчера', 'Вчера', '08.03', '06.03'].map((time, index) => (
              <li
                className={`conversation${index === 0 ? ' conversation--active' : ''}`}
                tabIndex={0}
                role="button"
                aria-label="Переписка с Имя Фамилия"
                key={time + index}
              >
                <div className="conversation__avatar" aria-hidden="true">
                  <UserAvatarIcon className="conversation__avatar-icon" />
                </div>

                <div className="conversation__body">
                  <div className="conversation__header">
                    <span className="conversation__name">Имя Фамилия</span>
                    <span className="conversation__time">{time}</span>
                  </div>
                  <p className="conversation__preview">Текст сообщения...</p>
                </div>
              </li>
            ))}
          </ul>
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

  async function handleDeleteAssignment(assignmentId: number) {
    if (!confirm('Удалить задание?')) return;

    try {
      await deleteAssignment(assignmentId);

      const freshAssignments = await getAssignments(defaultApiContext.widgetId);
      setApiAssignments(freshAssignments);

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

    return created.assignment;
  }

  const showToast = (message: string) => {
    setToast(message);
  };

  useEffect(() => {
    async function loadAssignments() {
      try {
        setAssignmentsLoading(true);
        setAssignmentsError(null);

        await createWidget();

        const assignments = await getAssignments(defaultApiContext.widgetId);
        setApiAssignments(assignments);
      } catch (error) {
        console.error(error);
        setAssignmentsError("Не удалось загрузить задания из backend");
      } finally {
        setAssignmentsLoading(false);
      }
    }

    loadAssignments();
  }, []);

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

  return (
    <div className="app-layout" id="app">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <MobileHeader open={sidebarOpen} onToggle={() => setSidebarOpen(open => !open)} />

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
            path="/assignments/constructor"
            element={<TestConstructorPage questions={questions} setQuestions={setQuestions} showToast={showToast} />}
          />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/archive" element={<ArchivePage />} />
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/students" element={<PlaceholderPage title="Студенты" text="Список студентов появится здесь." />} />
          <Route path="/settings" element={<PlaceholderPage title="Настройки" text="Настройки профиля и платформы." />} />
        </Routes>
      </main>

      <Toast message={toast} />
    </div>
  );
}
