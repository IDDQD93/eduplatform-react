import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import type { AssignmentOut } from '../../api/assignments';
import type { SubmissionOut } from '../../api/submissions';
import type { HomeworkDetailsOut } from '../../api/studentHomework';

import { getStudentAssignment } from '../../api/studentAssignments';
import { getStudentHomeworkDetails } from '../../api/studentHomework';
import {
    getStudentAttachmentUrl,
    getStudentSubmission,
} from '../../api/studentSubmissions';

type TestAnswerResult = {
    question_id?: number;
    answer?: unknown;
    is_correct?: boolean;
    points_awarded?: number;
};

function formatAnswer(value: unknown) {
    if (Array.isArray(value)) {
        return value.map(String).join(', ');
    }

    if (typeof value === 'boolean') {
        return value ? 'Верно' : 'Неверно';
    }

    if (value === null || value === undefined || value === '') {
        return 'Ответ не указан';
    }

    return String(value);
}

export function StudentSubmissionDetailsPage() {
    const navigate = useNavigate();
    const { submissionId } = useParams();

    const [submission, setSubmission] = useState<SubmissionOut | null>(null);
    const [assignment, setAssignment] = useState<AssignmentOut | null>(null);
    const [homework, setHomework] = useState<HomeworkDetailsOut | null>(null);

    const [loading, setLoading] = useState(false);
    const [downloadingIndex, setDownloadingIndex] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    const loadPage = async () => {
        if (!submissionId) {
            setError('Не указан ID работы');
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const loadedSubmission = await getStudentSubmission(submissionId);
            const loadedAssignment = await getStudentAssignment(
                loadedSubmission.assignment_id
            );

            setSubmission(loadedSubmission);
            setAssignment(loadedAssignment);

            if (loadedAssignment.type === 'homework') {
                try {
                    const loadedHomework = await getStudentHomeworkDetails(
                        loadedAssignment.id
                    );

                    setHomework(loadedHomework);
                } catch (homeworkError) {
                    console.warn('Не удалось получить детали домашней работы', homeworkError);
                    setHomework(null);
                }
            }
        } catch (error) {
            console.error(error);

            setError(
                error instanceof Error
                    ? `Не удалось загрузить работу: ${error.message}`
                    : 'Не удалось загрузить работу'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPage();
    }, [submissionId]);

    const formatDateTime = (date: string) =>
        new Date(date).toLocaleString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });

    const downloadAttachment = async (attachmentIndex: number) => {
        if (!submission) return;

        try {
            setDownloadingIndex(attachmentIndex);

            const result = await getStudentAttachmentUrl(
                submission.id,
                attachmentIndex
            );

            window.open(result.url, '_blank', 'noopener,noreferrer');
        } catch (error) {
            console.error(error);
            setError('Не удалось скачать прикреплённый файл');
        } finally {
            setDownloadingIndex(null);
        }
    };

    if (loading) {
        return (
            <section className="page">
                <p className="text-muted">Работа загружается...</p>
            </section>
        );
    }

    if (error || !submission || !assignment) {
        return (
            <section className="page">
                <button
                    className="back-btn"
                    type="button"
                    onClick={() => navigate('/student/archive')}
                >
                    ←
                </button>

                <p className="text-danger">{error ?? 'Работа не найдена'}</p>
            </section>
        );
    }

    const ai = submission.grading.ai;
    const final = submission.grading.final;

    const description =
        homework?.prompt ||
        assignment.description ||
        'Описание задания отсутствует.';

    const answerText =
        submission.payload.markdown ||
        submission.payload.text ||
        'Текстовый ответ не был добавлен.';

    const attachments = submission.payload.attachments ?? [];

    const testAnswers = Array.isArray(submission.payload.answers)
        ? (submission.payload.answers as TestAnswerResult[])
        : [];

    const aiPercent =
        ai && assignment.max_score > 0
            ? Math.round((ai.score / assignment.max_score) * 100)
            : null;

    const getRubricClassName = (points: number, maxPoints: number) => {
        if (maxPoints <= 0) return 'student-result-rubric--neutral';

        const ratio = points / maxPoints;

        if (ratio >= 0.75) return 'student-result-rubric--success';
        if (ratio >= 0.45) return 'student-result-rubric--warning';

        return 'student-result-rubric--danger';
    };

    return (
        <section className="page student-result-page">
            <header className="student-result-header">
                <button
                    className="back-btn"
                    type="button"
                    aria-label="Вернуться в архив"
                    onClick={() => navigate('/student/archive')}
                >
                    ←
                </button>

                <div className="student-result-header__title">
                    <h1 className="page-title">Просмотр работы</h1>
                    <p className="text-muted">{assignment.title}</p>
                </div>

                <div className="student-result-header__meta">
                    <span className="text-muted">
                        Сдано: {formatDateTime(submission.submitted_at)}
                    </span>

                    {submission.is_late ? (
                        <span className="student-result-late">Сдано с опозданием</span>
                    ) : null}
                </div>
            </header>

            <article className="student-result-card">
                <h2 className="student-result-card__title">Описание</h2>

                <div className="student-result-description">
                    {description}
                </div>

                {homework?.grading_criteria ? (
                    <div className="student-result-criteria">
                        <strong>Критерии оценивания</strong>
                        <p>{homework.grading_criteria}</p>
                    </div>
                ) : null}
            </article>

            <article className="student-result-card">
                <h2 className="student-result-card__title">Ваш ответ</h2>

                {attachments.length > 0 ? (
                    <div className="student-result-files">
                        {attachments.map((attachment, index) => (
                            <div
                                className="student-result-file"
                                key={`${attachment.s3_key}-${index}`}
                            >
                                <div className="student-result-file__info">
                                    <span className="student-result-file__icon">▤</span>

                                    <div>
                                        <strong>{attachment.filename}</strong>

                                        <span className="text-muted">
                                            {(attachment.size / 1024).toFixed(1)} КБ
                                        </span>
                                    </div>
                                </div>

                                <button
                                    className="student-result-file__download"
                                    type="button"
                                    disabled={downloadingIndex === index}
                                    onClick={() => downloadAttachment(index)}
                                    aria-label={`Скачать ${attachment.filename}`}
                                >
                                    {downloadingIndex === index ? '…' : '⇩'}
                                </button>
                            </div>
                        ))}
                    </div>
                ) : null}

                {submission.type === 'homework' ? (
                    <div className="student-result-answer">
                        {answerText}
                    </div>
                ) : (
                    <div className="student-result-test-answers">
                        {testAnswers.map((answer, index) => (
                            <div
                                className="student-result-test-answer"
                                key={`${answer.question_id}-${index}`}
                            >
                                <div>
                                    <strong>Вопрос {index + 1}</strong>
                                    <p>{formatAnswer(answer.answer)}</p>
                                </div>

                                <span
                                    className={
                                        answer.is_correct
                                            ? 'student-result-test-badge student-result-test-badge--success'
                                            : 'student-result-test-badge student-result-test-badge--danger'
                                    }
                                >
                                    {answer.is_correct ? 'Верно' : 'Неверно'}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </article>

            {final ? (
                <div className="student-result-notice student-result-notice--success">
                    <span>✓</span>

                    <p>
                        Проверка преподавателем завершена. Итоговая оценка может отличаться
                        от предварительной оценки ИИ.
                    </p>
                </div>
            ) : ai ? (
                <div className="student-result-notice student-result-notice--info">
                    <span>ⓘ</span>

                    <p>
                        Ваше задание проанализировано нашим ИИ. Преподаватель скоро проверит
                        его и выставит итоговую оценку.
                    </p>
                </div>
            ) : (
                <div className="student-result-notice student-result-notice--waiting">
                    <span>◷</span>

                    <p>
                        Работа отправлена. Анализ ИИ ещё выполняется.
                    </p>
                </div>
            )}

            <div className="student-result-grading">
                <article className="student-result-card">
                    <h2 className="student-result-card__title">Анализ ИИ</h2>

                    {ai ? (
                        <>
                            <div className="student-result-score">
                                <span>☆ Оценка ИИ</span>

                                <strong>
                                    {aiPercent !== null ? `${aiPercent}%` : ai.score}
                                </strong>
                            </div>

                            <h3 className="student-result-subtitle">Комментарии ИИ</h3>

                            {ai.feedback ? (
                                <div className="student-result-ai-feedback">
                                    {ai.feedback}
                                </div>
                            ) : null}

                            {ai.rubric_breakdown.length > 0 ? (
                                <div className="student-result-rubrics">
                                    {ai.rubric_breakdown.map((item, index) => (
                                        <div
                                            className={`student-result-rubric ${getRubricClassName(
                                                item.points,
                                                item.max_points
                                            )}`}
                                            key={`${item.criterion}-${index}`}
                                        >
                                            <div className="student-result-rubric__header">
                                                <strong>{item.criterion}</strong>

                                                <span>
                                                    {item.points}/{item.max_points}
                                                </span>
                                            </div>

                                            <p>{item.comment}</p>
                                        </div>
                                    ))}
                                </div>
                            ) : null}
                        </>
                    ) : (
                        <p className="text-muted">
                            Анализ ИИ пока недоступен.
                        </p>
                    )}
                </article>

                <article className="student-result-card">
                    <h2 className="student-result-card__title">
                        Оценка преподавателя
                    </h2>

                    <p className="student-result-label">Оценка (0–100)</p>

                    <div className="student-result-score student-result-score--teacher">
                        <span>☆ Оценка преподавателя</span>

                        <strong>
                            {final?.score ?? '—'}
                        </strong>
                    </div>

                    <p className="student-result-label">Обратная связь</p>

                    <div className="student-result-teacher-feedback">
                        {final?.feedback || 'Комментарий преподавателя пока отсутствует.'}
                    </div>
                </article>
            </div>
        </section>
    );
}