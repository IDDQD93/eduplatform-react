import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import type { AssignmentOut } from '../../api/assignments';
import { getStudentAssignment } from '../../api/studentAssignments';
import { getStudentSubmission } from '../../api/studentSubmissions';

const FINISHED_STATUSES = [
    'pending_teacher',
    'graded',
    'auto_graded',
];

export function StudentAiCheckingPage() {
    const navigate = useNavigate();
    const { submissionId } = useParams();

    const [assignment, setAssignment] = useState<AssignmentOut | null>(null);
    const [progress, setProgress] = useState(12);
    const [finished, setFinished] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        let pollTimeout: number | undefined;
        let redirectTimeout: number | undefined;
        let assignmentLoaded = false;

        const pageOpenedAt = Date.now();

        async function checkSubmission() {
            if (!submissionId) {
                setError('Не указан ID отправленной работы');
                return;
            }

            try {
                const submission = await getStudentSubmission(submissionId);

                if (cancelled) return;

                if (!assignmentLoaded) {
                    const assignmentData = await getStudentAssignment(
                        submission.assignment_id
                    );

                    if (cancelled) return;

                    setAssignment(assignmentData);
                    assignmentLoaded = true;
                }

                const hasAiResult = submission.grading.ai !== null;

                const processingFinished =
                    hasAiResult ||
                    FINISHED_STATUSES.includes(submission.status);

                if (processingFinished) {
                    setProgress(100);
                    setFinished(true);

                    // Экран проверки будет виден минимум полторы секунды.
                    const elapsed = Date.now() - pageOpenedAt;
                    const redirectDelay = Math.max(700, 1500 - elapsed);

                    redirectTimeout = window.setTimeout(() => {
                        navigate(`/student/archive/${submission.id}`, {
                            replace: true,
                        });
                    }, redirectDelay);

                    return;
                }

                pollTimeout = window.setTimeout(checkSubmission, 3000);
            } catch (requestError) {
                console.error(requestError);

                if (cancelled) return;

                setError(
                    requestError instanceof Error
                        ? `Не удалось проверить статус работы: ${requestError.message}`
                        : 'Не удалось проверить статус работы'
                );
            }
        }

        checkSubmission();

        return () => {
            cancelled = true;

            if (pollTimeout !== undefined) {
                window.clearTimeout(pollTimeout);
            }

            if (redirectTimeout !== undefined) {
                window.clearTimeout(redirectTimeout);
            }
        };
    }, [navigate, submissionId]);

    useEffect(() => {
        if (finished || error) return undefined;

        const progressInterval = window.setInterval(() => {
            setProgress((currentProgress) => {
                if (currentProgress >= 92) {
                    return currentProgress;
                }

                const increment = Math.floor(Math.random() * 4) + 1;

                return Math.min(currentProgress + increment, 92);
            });
        }, 1000);

        return () => window.clearInterval(progressInterval);
    }, [error, finished]);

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

    if (error) {
        return (
            <section className="page student-ai-checking-page">
                <button
                    className="back-btn"
                    type="button"
                    onClick={() => navigate('/student/archive')}
                    aria-label="Вернуться в архив"
                >
                    ←
                </button>

                <div className="student-ai-checking-error">
                    <h1 className="page-title">Не удалось проверить работу</h1>

                    <p className="text-danger">{error}</p>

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
                            onClick={() => window.location.reload()}
                        >
                            Повторить
                        </button>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="page student-ai-checking-page">
            <header className="student-ai-checking-header">
                <button
                    className="back-btn"
                    type="button"
                    aria-label="Вернуться в архив"
                    onClick={() => navigate('/student/archive')}
                >
                    ←
                </button>

                <div>
                    <h1 className="page-title">
                        {assignment?.title ?? 'Отправленная работа'}
                    </h1>

                    <p className="text-muted">
                        Срок сдачи:{' '}
                        {assignment
                            ? formatDeadline(assignment.deadline)
                            : 'Загружается...'}
                    </p>
                </div>
            </header>

            <article className="student-ai-checking-card">
                <div className="student-ai-checking-icon" aria-hidden="true">
                    <span>✦</span>
                    <span>✧</span>
                    <span>✦</span>
                </div>

                <h2>
                    {finished
                        ? 'Анализ завершён'
                        : 'ИИ анализирует вашу работу'}
                </h2>

                <p className="student-ai-checking-description">
                    {finished
                        ? 'Открываем подробные результаты проверки...'
                        : 'Это займёт всего несколько мгновений. Пожалуйста, не закрывайте эту страницу.'}
                </p>

                <div
                    className="student-ai-progress"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                >
                    <div
                        className="student-ai-progress__value"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                <span className="student-ai-progress__text">
                    {progress}%
                </span>

                <div className="student-ai-checking-info">
                    <strong>Что происходит?</strong>

                    <p>
                        Наш ИИ проверяет ваше решение, оценивая его точность,
                        полноту и качество. После анализа преподаватель сможет
                        ознакомиться с результатом и выставить итоговую оценку.
                    </p>
                </div>
            </article>
        </section>
    );
}