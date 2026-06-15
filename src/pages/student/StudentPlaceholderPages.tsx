import { useEffect, useState, type ChangeEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import type { AssignmentOut } from '../../api/assignments';
import {
    getStudentAssignment,
    getStudentAssignments,
} from '../../api/studentAssignments';
import {
    getStudentHomeworkDetails,
    type HomeworkDetailsOut,
} from '../../api/studentHomework';
import {
    getStudentSubmissions,
    submitStudentHomework,
} from '../../api/studentSubmissions';
import type { QuestionOut } from '../../api/questions';
import type { SubmissionOut } from '../../api/submissions';
import {
    getStudentTestQuestions,
    submitStudentTest,
    type StudentTestAnswer,
} from '../../api/studentTests';

export function StudentDashboardPage() {
    return (
        <section className="page">
            <h1 className="page-title">Главная</h1>
            <p className="text-muted">Личный кабинет студента.</p>
        </section>
    );
}

export function StudentAssignmentsPage() {
    const navigate = useNavigate();

    const [assignments, setAssignments] = useState<AssignmentOut[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadAssignments() {
            try {
                setLoading(true);
                setError(null);

                const data = await getStudentAssignments();
                setAssignments(data);
            } catch (error) {
                console.error(error);
                setError('Не удалось загрузить задания');
            } finally {
                setLoading(false);
            }
        }

        loadAssignments();
    }, []);

    return (
        <section className="page">
            <h1 className="page-title">Задания</h1>

            {loading ? (
                <p className="text-muted">Задания загружаются...</p>
            ) : null}

            {error ? (
                <p className="text-danger">{error}</p>
            ) : null}

            {!loading && !error && assignments.length === 0 ? (
                <p className="text-muted">Доступных заданий пока нет.</p>
            ) : null}

            <div className="assignments-list">
                {assignments.map((assignment) => (
                    <article className="assignment-card" key={assignment.id}>
                        <div className="assignment-card__info">
                            <h3 className="assignment-card__title">
                                {assignment.title}
                            </h3>

                            <span
                                className={`badge ${assignment.type === 'test' ? 'badge--blue' : 'badge--gray'
                                    }`}
                            >
                                {assignment.type === 'test' ? 'Тест' : 'Домашняя работа'}
                            </span>
                        </div>

                        <div className="assignment-card__meta">
                            <span className="text-muted">
                                Срок сдачи:{' '}
                                {assignment.deadline
                                    ? new Date(assignment.deadline).toLocaleString('ru-RU', {
                                        day: '2-digit',
                                        month: '2-digit',
                                        year: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })
                                    : 'Без срока'}
                            </span>

                            <span className="text-muted">
                                Макс. балл: {assignment.max_score}
                            </span>
                        </div>

                        <div className="assignment-card__actions">
                            <button
                                className="btn btn--primary btn--sm"
                                type="button"
                                onClick={() => navigate(`/student/assignments/${assignment.id}`)}
                            >
                                Открыть
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}

export function StudentAssignmentPage() {
    const navigate = useNavigate();
    const { assignmentId } = useParams();

    const numericAssignmentId = Number(assignmentId);

    const [assignment, setAssignment] = useState<AssignmentOut | null>(null);
    const [homework, setHomework] = useState<HomeworkDetailsOut | null>(null);
    const [answerText, setAnswerText] = useState('');
    const [files, setFiles] = useState<File[]>([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    useEffect(() => {
        async function loadAssignment() {
            if (!Number.isFinite(numericAssignmentId)) {
                setError('Некорректный ID задания');
                return;
            }

            try {
                setLoading(true);
                setError(null);

                const assignmentData = await getStudentAssignment(numericAssignmentId);
                setAssignment(assignmentData);

                if (assignmentData.type === 'homework') {
                    try {
                        const homeworkData = await getStudentHomeworkDetails(numericAssignmentId);
                        setHomework(homeworkData);
                    } catch (homeworkError) {
                        console.warn('Homework details не найдены', homeworkError);
                        setHomework(null);
                    }
                }
            } catch (error) {
                console.error(error);

                setError(
                    error instanceof Error
                        ? `Не удалось загрузить задание: ${error.message}`
                        : 'Не удалось загрузить задание'
                );
            } finally {
                setLoading(false);
            }
        }

        loadAssignment();
    }, [numericAssignmentId]);

    const handleFilesChange = (event: ChangeEvent<HTMLInputElement>) => {
        const selectedFiles = Array.from(event.target.files ?? []);

        setFiles((currentFiles) => [...currentFiles, ...selectedFiles]);

        event.target.value = '';
    };

    const removeFile = (fileName: string) => {
        setFiles((currentFiles) =>
            currentFiles.filter((file) => file.name !== fileName)
        );
    };

    const handleSubmit = async () => {
        if (!assignment) return;

        const text = answerText.trim();

        if (!text && files.length === 0) {
            setError('Введите текст ответа или прикрепите файл');
            return;
        }

        try {
            setSubmitting(true);
            setError(null);
            setSuccessMessage(null);

            const createdSubmission = await submitStudentHomework(assignment.id, {
                text,
                markdown: text,
                files,
            });

            setAnswerText('');
            setFiles([]);

            navigate(
                `/student/submissions/${createdSubmission.id}/checking`,
                {
                    replace: true,
                }
            );
        } catch (error) {
            console.error(error);

            setError(
                error instanceof Error
                    ? `Не удалось отправить работу: ${error.message}`
                    : 'Не удалось отправить работу'
            );
        } finally {
            setSubmitting(false);
        }
    };

    const formatDeadline = (deadline: string | null) => {
        if (!deadline) return 'Без срока';

        return new Date(deadline).toLocaleString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (loading) {
        return (
            <section className="page">
                <p className="text-muted">Задание загружается...</p>
            </section>
        );
    }

    if (error && !assignment) {
        return (
            <section className="page">
                <button
                    className="back-btn"
                    type="button"
                    onClick={() => navigate('/student/assignments')}
                >
                    ←
                </button>

                <p className="text-danger">{error}</p>
            </section>
        );
    }

    if (!assignment) {
        return (
            <section className="page">
                <p className="text-muted">Задание не найдено.</p>
            </section>
        );
    }

    if (assignment.type === 'test') {
        return (
            <section className="page student-assignment-page">
                <div className="student-assignment-header">
                    <button
                        className="back-btn"
                        type="button"
                        onClick={() => navigate('/student/assignments')}
                        aria-label="Назад"
                    >
                        ←
                    </button>

                    <div>
                        <h1 className="page-title">{assignment.title}</h1>

                        <p className="text-muted">
                            Срок сдачи: {formatDeadline(assignment.deadline)}
                        </p>
                    </div>
                </div>

                <article className="student-task-card">
                    <h2 className="section-title">Описание</h2>

                    <div className="student-task-description">
                        <p>{assignment.description || 'Описание теста отсутствует.'}</p>

                        <p className="text-muted">
                            Тип задания: Тест
                        </p>

                        <p className="text-muted">
                            Максимальный балл: {assignment.max_score}
                        </p>

                        <p className="text-muted">
                            Статус: Не начато
                        </p>
                    </div>

                    <div className="student-form-actions">
                        <button
                            className="btn btn--primary"
                            type="button"
                            onClick={() => navigate(`/student/assignments/${assignment.id}/test`)}
                        >
                            Начать тест
                        </button>
                    </div>
                </article>
            </section>
        );
    }

    const description =
        homework?.prompt || assignment.description || 'Описание задания отсутствует.';

    return (
        <section className="page student-assignment-page">
            <div className="student-assignment-header">
                <button
                    className="back-btn"
                    type="button"
                    onClick={() => navigate('/student/assignments')}
                    aria-label="Назад"
                >
                    ←
                </button>

                <div>
                    <h1 className="page-title">{assignment.title}</h1>

                    <p className="text-muted">
                        Срок сдачи: {formatDeadline(assignment.deadline)}
                    </p>
                </div>
            </div>

            {successMessage ? (
                <div className="student-submit-success">{successMessage}</div>
            ) : null}

            {error ? <p className="text-danger">{error}</p> : null}

            <article className="student-task-card">
                <h2 className="section-title">Описание</h2>

                <div className="student-task-description">
                    <p>{description}</p>

                    {homework?.grading_criteria ? (
                        <>
                            <h3>Критерии оценивания</h3>
                            <p>{homework.grading_criteria}</p>
                        </>
                    ) : null}

                    {homework?.accepted_formats?.length ? (
                        <p className="text-muted">
                            Допустимые форматы: {homework.accepted_formats.join(', ')}
                        </p>
                    ) : null}
                </div>
            </article>

            <article className="student-task-card">
                <h2 className="section-title">Загрузите свою работу</h2>

                <label className="student-upload-zone">
                    <input
                        type="file"
                        multiple
                        hidden
                        onChange={handleFilesChange}
                    />

                    <span className="student-upload-zone__icon">☁</span>

                    <span>
                        <strong>Нажмите</strong>, чтобы выбрать файл
                        <br />
                        или перетащите его сюда
                    </span>
                </label>

                {files.length > 0 ? (
                    <div className="student-files-list">
                        {files.map((file) => (
                            <div className="student-file-item" key={file.name}>
                                <span>📄 {file.name}</span>

                                <button
                                    type="button"
                                    aria-label={`Удалить файл ${file.name}`}
                                    onClick={() => removeFile(file.name)}
                                >
                                    🗑
                                </button>
                            </div>
                        ))}
                    </div>
                ) : null}

                <label className="form-label" htmlFor="studentAnswer">
                    Введите ответ на задание
                </label>

                <div className="student-editor-toolbar" aria-hidden="true">
                    <span>B</span>
                    <span>I</span>
                    <span>U</span>
                    <span>S</span>
                    <span>≡</span>
                    <span>☰</span>
                    <span>🔗</span>
                    <span>🖼</span>
                </div>

                <textarea
                    id="studentAnswer"
                    className="form-textarea student-answer-editor"
                    value={answerText}
                    onChange={(event) => setAnswerText(event.target.value)}
                    placeholder="Введите сообщение..."
                />

                <div className="student-form-actions">
                    <button
                        className="btn btn--outline"
                        type="button"
                        onClick={() => navigate('/student/assignments')}
                    >
                        Сохранить
                    </button>

                    <button
                        className="btn btn--primary"
                        type="button"
                        onClick={handleSubmit}
                        disabled={submitting}
                    >
                        {submitting ? 'Отправка...' : 'Отправить'}
                    </button>
                </div>
            </article>
        </section>
    );
}

type StudentArchiveRow = {
    assignment: AssignmentOut;
    submission: {
        id: string;
        submitted_at: string;
        status: string;
        attempt_number: number;
        attempt_score: number | null;
        effective_score: number | null;
        grading?: {
            final?: {
                score: number;
                feedback: string | null;
                graded_at: string;
            } | null;
        };
    };
};

export function StudentArchivePage() {
    const navigate = useNavigate();

    const [rows, setRows] = useState<StudentArchiveRow[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const formatDateTime = (date: string) => {
        return new Date(date).toLocaleString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'pending_ai':
                return 'Проверяется ИИ';
            case 'pending_teacher':
                return 'На проверке';
            case 'graded':
                return 'Проверено';
            case 'auto_graded':
                return 'Проверено автоматически';
            default:
                return status || 'Неизвестно';
        }
    };

    const getStatusClassName = (status: string) => {
        if (status === 'graded' || status === 'auto_graded') {
            return 'student-archive-status student-archive-status--success';
        }

        if (status === 'pending_ai' || status === 'pending_teacher') {
            return 'student-archive-status student-archive-status--pending';
        }

        return 'student-archive-status';
    };

    const getScore = (row: StudentArchiveRow) => {
        const finalScore = row.submission.grading?.final?.score;

        if (finalScore !== undefined && finalScore !== null) {
            return finalScore;
        }

        if (row.submission.effective_score !== null) {
            return row.submission.effective_score;
        }

        if (row.submission.attempt_score !== null) {
            return row.submission.attempt_score;
        }

        return '—';
    };

    useEffect(() => {
        async function loadArchive() {
            try {
                setLoading(true);
                setError(null);

                const assignments = await getStudentAssignments();

                const result = await Promise.all(
                    assignments.map(async (assignment) => {
                        try {
                            const submissions = await getStudentSubmissions(assignment.id);

                            return submissions.map((submission) => ({
                                assignment,
                                submission,
                            }));
                        } catch (submissionError) {
                            console.warn(
                                `Не удалось загрузить сдачи по заданию ${assignment.id}`,
                                submissionError
                            );

                            return [];
                        }
                    })
                );

                const archiveRows = result
                    .flat()
                    .sort(
                        (a, b) =>
                            new Date(b.submission.submitted_at).getTime() -
                            new Date(a.submission.submitted_at).getTime()
                    );

                setRows(archiveRows);
            } catch (error) {
                console.error(error);

                setError(
                    error instanceof Error
                        ? `Не удалось загрузить архив: ${error.message}`
                        : 'Не удалось загрузить архив'
                );
            } finally {
                setLoading(false);
            }
        }

        loadArchive();
    }, []);

    return (
        <section className="page">
            <h1 className="page-title">Архив</h1>

            {loading ? (
                <p className="text-muted">Архив загружается...</p>
            ) : null}

            {error ? (
                <p className="text-danger">{error}</p>
            ) : null}

            {!loading && !error && rows.length === 0 ? (
                <p className="text-muted">
                    В архиве пока нет отправленных работ.
                </p>
            ) : null}

            {rows.length > 0 ? (
                <div className="student-archive-list">
                    {rows.map((row) => {
                        const finalFeedback = row.submission.grading?.final?.feedback;

                        return (
                            <article
                                className="student-archive-card"
                                key={row.submission.id}
                            >
                                <div className="student-archive-card__main">
                                    <div>
                                        <h2 className="student-archive-card__title">
                                            {row.assignment.title}
                                        </h2>

                                        <p className="text-muted">
                                            Сдано: {formatDateTime(row.submission.submitted_at)}
                                        </p>
                                    </div>

                                    <span
                                        className={getStatusClassName(row.submission.status)}
                                    >
                                        {getStatusText(row.submission.status)}
                                    </span>
                                </div>

                                <div className="student-archive-card__meta">
                                    <span className="text-muted">
                                        Тип:{' '}
                                        {row.assignment.type === 'test'
                                            ? 'Тест'
                                            : 'Домашняя работа'}
                                    </span>

                                    <span className="text-muted">
                                        Попытка: {row.submission.attempt_number}
                                    </span>

                                    <span className="text-muted">
                                        Оценка: <strong>{getScore(row)}</strong>
                                    </span>

                                    <span className="text-muted">
                                        Макс. балл: {row.assignment.max_score}
                                    </span>
                                </div>

                                {finalFeedback ? (
                                    <div className="student-archive-feedback">
                                        <strong>Комментарий преподавателя</strong>
                                        <p>{finalFeedback}</p>
                                    </div>
                                ) : null}

                                <div className="student-archive-card__actions">
                                    <button
                                        className="btn btn--outline btn--sm"
                                        type="button"
                                        onClick={() =>
                                            navigate(`/student/archive/${row.submission.id}`)
                                        }
                                    >
                                        Подробнее
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            ) : null}
        </section>
    );
}


export function StudentTeachersPage() {
    return (
        <section className="page">
            <h1 className="page-title">Преподаватели</h1>
            <p className="text-muted">Здесь будет список преподавателей.</p>
        </section>
    );
}

export function StudentSettingsPage() {
    return (
        <section className="page">
            <h1 className="page-title">Настройки</h1>
            <p className="text-muted">Настройки профиля студента.</p>
        </section>
    );
}

type StudentTestResultAnswer = {
    question_id: number;
    answer: unknown;
    is_correct: boolean;
    points_awarded: number;
};

type StudentTestSubmissionPayload = {
    answers?: StudentTestResultAnswer[];
};

function getStringArray(value: unknown): string[] {
    if (!Array.isArray(value)) {
        return [];
    }

    return value.filter((item): item is string => typeof item === 'string');
}

function getAnswerText(value: unknown): string {
    if (Array.isArray(value)) {
        return value.map(String).join(', ');
    }

    if (value === null || value === undefined) {
        return '—';
    }

    if (typeof value === 'boolean') {
        return value ? 'Верно' : 'Неверно';
    }

    return String(value);
}

function getTestResultAnswers(
    submission: SubmissionOut | null
): StudentTestResultAnswer[] {
    const payload = submission?.payload as StudentTestSubmissionPayload | undefined;

    return Array.isArray(payload?.answers) ? payload.answers : [];
}

export function StudentTestPage() {
    const navigate = useNavigate();
    const { assignmentId } = useParams();

    const numericAssignmentId = Number(assignmentId);

    const [assignment, setAssignment] = useState<AssignmentOut | null>(null);
    const [questions, setQuestions] = useState<QuestionOut[]>([]);
    const [answers, setAnswers] = useState<Record<number, unknown>>({});
    const [result, setResult] = useState<SubmissionOut | null>(null);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadTest() {
            if (!Number.isFinite(numericAssignmentId)) {
                setError('Некорректный ID теста');
                return;
            }

            try {
                setLoading(true);
                setError(null);

                const [assignmentData, questionsData] = await Promise.all([
                    getStudentAssignment(numericAssignmentId),
                    getStudentTestQuestions(numericAssignmentId),
                ]);

                setAssignment(assignmentData);
                setQuestions([...questionsData].sort((a, b) => a.order - b.order));
            } catch (error) {
                console.error(error);

                setError(
                    error instanceof Error
                        ? `Не удалось загрузить тест: ${error.message}`
                        : 'Не удалось загрузить тест'
                );
            } finally {
                setLoading(false);
            }
        }

        loadTest();
    }, [numericAssignmentId]);

    const formatDeadline = (deadline: string | null) => {
        if (!deadline) return 'Без срока';

        return new Date(deadline).toLocaleString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const setAnswer = (questionId: number, value: unknown) => {
        setAnswers((currentAnswers) => ({
            ...currentAnswers,
            [questionId]: value,
        }));
    };

    const toggleMultiAnswer = (questionId: number, option: string) => {
        const currentValue = answers[questionId];
        const selectedOptions = getStringArray(currentValue);

        const nextOptions = selectedOptions.includes(option)
            ? selectedOptions.filter((item) => item !== option)
            : [...selectedOptions, option];

        setAnswer(questionId, nextOptions);
    };

    const hasAnswer = (question: QuestionOut) => {
        const answer = answers[question.id];

        if (question.type === 'multi') {
            return Array.isArray(answer) && answer.length > 0;
        }

        if (question.type === 'bool') {
            return typeof answer === 'boolean';
        }

        if (question.type === 'short_text') {
            return typeof answer === 'string' && answer.trim().length > 0;
        }

        return typeof answer === 'string' && answer.length > 0;
    };

    const normalizeAnswer = (question: QuestionOut) => {
        const answer = answers[question.id];

        if (question.type === 'short_text') {
            return typeof answer === 'string' ? answer.trim() : '';
        }

        if (question.type === 'multi') {
            return Array.isArray(answer) ? answer : [];
        }

        return answer;
    };

    const handleSubmitTest = async () => {
        if (!assignment) return;

        const unansweredQuestions = questions.filter((question) => !hasAnswer(question));

        if (unansweredQuestions.length > 0) {
            setError(`Ответьте на все вопросы. Пропущено: ${unansweredQuestions.length}`);
            return;
        }

        const testAnswers: StudentTestAnswer[] = questions.map((question) => ({
            question_id: question.id,
            answer: normalizeAnswer(question),
        }));

        try {
            setSubmitting(true);
            setError(null);

            const submission = await submitStudentTest(assignment.id, testAnswers);

            setResult(submission);
        } catch (error) {
            console.error(error);

            setError(
                error instanceof Error
                    ? `Не удалось отправить тест: ${error.message}`
                    : 'Не удалось отправить тест'
            );
        } finally {
            setSubmitting(false);
        }
    };

    const renderQuestionInput = (question: QuestionOut) => {
        const options = Array.isArray(question.options) ? question.options : [];

        if (question.type === 'single') {
            return (
                <div className="student-test-options">
                    {options.map((option) => (
                        <label className="student-test-option" key={option}>
                            <input
                                type="radio"
                                name={`question-${question.id}`}
                                checked={answers[question.id] === option}
                                onChange={() => setAnswer(question.id, option)}
                            />

                            <span>{option}</span>
                        </label>
                    ))}
                </div>
            );
        }

        if (question.type === 'multi') {
            const selectedOptions = getStringArray(answers[question.id]);

            return (
                <div className="student-test-options">
                    {options.map((option) => (
                        <label className="student-test-option" key={option}>
                            <input
                                type="checkbox"
                                checked={selectedOptions.includes(option)}
                                onChange={() => toggleMultiAnswer(question.id, option)}
                            />

                            <span>{option}</span>
                        </label>
                    ))}
                </div>
            );
        }

        if (question.type === 'bool') {
            return (
                <div className="student-test-options student-test-options--inline">
                    <label className="student-test-option">
                        <input
                            type="radio"
                            name={`question-${question.id}`}
                            checked={answers[question.id] === true}
                            onChange={() => setAnswer(question.id, true)}
                        />

                        <span>Верно</span>
                    </label>

                    <label className="student-test-option">
                        <input
                            type="radio"
                            name={`question-${question.id}`}
                            checked={answers[question.id] === false}
                            onChange={() => setAnswer(question.id, false)}
                        />

                        <span>Неверно</span>
                    </label>
                </div>
            );
        }

        const currentAnswer = answers[question.id];

        return (
            <textarea
                className="form-textarea student-test-short-answer"
                value={typeof currentAnswer === 'string' ? currentAnswer : ''}
                onChange={(event) => setAnswer(question.id, event.target.value)}
                placeholder="Введите ответ..."
            />
        );
    };

    const resultAnswers = getTestResultAnswers(result);

    if (loading) {
        return (
            <section className="page">
                <p className="text-muted">Тест загружается...</p>
            </section>
        );
    }

    if (error && !assignment) {
        return (
            <section className="page">
                <button
                    className="back-btn"
                    type="button"
                    onClick={() => navigate('/student/assignments')}
                >
                    ←
                </button>

                <p className="text-danger">{error}</p>
            </section>
        );
    }

    if (!assignment) {
        return (
            <section className="page">
                <p className="text-muted">Тест не найден.</p>
            </section>
        );
    }

    if (result) {
        const finalScore = result.grading?.final?.score ?? result.effective_score ?? '—';

        return (
            <section className="page student-test-page">
                <div className="student-assignment-header">
                    <button
                        className="back-btn"
                        type="button"
                        onClick={() => navigate(`/student/assignments/${assignment.id}`)}
                        aria-label="Назад"
                    >
                        ←
                    </button>

                    <div>
                        <h1 className="page-title">Результат теста</h1>

                        <p className="text-muted">{assignment.title}</p>
                    </div>
                </div>

                <article className="student-task-card">
                    <div className="student-test-result-summary">
                        <span>Итоговый балл</span>
                        <strong>
                            {finalScore} / {assignment.max_score}
                        </strong>
                    </div>

                    <p className="text-muted">
                        Статус: Проверено автоматически
                    </p>
                </article>

                <div className="student-test-result-list">
                    {resultAnswers.map((answerResult, index) => (
                        <article
                            className="student-test-question-card"
                            key={`${answerResult.question_id}-${index}`}
                        >
                            <div className="student-test-question-card__header">
                                <h2>Вопрос {index + 1}</h2>

                                <span
                                    className={
                                        answerResult.is_correct
                                            ? 'student-test-result-badge student-test-result-badge--success'
                                            : 'student-test-result-badge student-test-result-badge--danger'
                                    }
                                >
                                    {answerResult.is_correct ? 'Верно' : 'Неверно'}
                                </span>
                            </div>

                            <p className="text-muted">
                                Баллы: {answerResult.points_awarded}
                            </p>

                            <p>
                                Ваш ответ:{' '}
                                <strong>
                                    {getAnswerText(answerResult.answer)}
                                </strong>
                            </p>
                        </article>
                    ))}
                </div>

                <div className="student-form-actions">
                    <button
                        className="btn btn--outline"
                        type="button"
                        onClick={() => navigate('/student/archive')}
                    >
                        Перейти в архив
                    </button>

                    <button
                        className="btn btn--primary"
                        type="button"
                        onClick={() => navigate('/student/assignments')}
                    >
                        К заданиям
                    </button>
                </div>
            </section>
        );
    }

    return (
        <section className="page student-test-page">
            <div className="student-assignment-header">
                <button
                    className="back-btn"
                    type="button"
                    onClick={() => navigate(`/student/assignments/${assignment.id}`)}
                    aria-label="Назад"
                >
                    ←
                </button>

                <div>
                    <h1 className="page-title">{assignment.title}</h1>

                    <p className="text-muted">
                        Срок сдачи: {formatDeadline(assignment.deadline)}
                    </p>
                </div>
            </div>

            <article className="student-task-card">
                <h2 className="section-title">Описание</h2>

                <div className="student-task-description">
                    <p>{assignment.description || 'Описание теста отсутствует.'}</p>

                    <p className="text-muted">
                        Вопросов: {questions.length}
                    </p>

                    <p className="text-muted">
                        Максимальный балл: {assignment.max_score}
                    </p>
                </div>
            </article>

            {error ? <p className="text-danger">{error}</p> : null}

            <div className="student-test-list">
                {questions.map((question, index) => (
                    <article className="student-test-question-card" key={question.id}>
                        <div className="student-test-question-card__header">
                            <h2>Вопрос {index + 1}</h2>

                            <span className="student-test-points">
                                {question.points} балл.
                            </span>
                        </div>

                        <p className="student-test-question-text">{question.text}</p>

                        {renderQuestionInput(question)}
                    </article>
                ))}
            </div>

            <div className="student-form-actions">
                <button
                    className="btn btn--outline"
                    type="button"
                    onClick={() => navigate(`/student/assignments/${assignment.id}`)}
                >
                    Назад
                </button>

                <button
                    className="btn btn--primary"
                    type="button"
                    onClick={handleSubmitTest}
                    disabled={submitting || questions.length === 0}
                >
                    {submitting ? 'Отправка...' : 'Завершить тест'}
                </button>
            </div>
        </section>
    );
}

