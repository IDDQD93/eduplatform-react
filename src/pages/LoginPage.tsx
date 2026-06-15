import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { AcademicCapIcon } from '../components/icons/AcademicCapIcon';
import { useAuth, type UserRole } from '../auth/AuthContext';

const demoCredentials = {
    teacher: {
        email: 'teacher@edu.local',
        password: 'teacher',
    },
    student: {
        email: 'student@edu.local',
        password: 'student',
    },
};

export function LoginPage() {
    const navigate = useNavigate();
    const { session, login } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);

    if (session) {
        return (
            <Navigate
                to={session.user.role === 'student' ? '/student' : '/'}
                replace
            />
        );
    }

    const authorize = (loginEmail: string, loginPassword: string) => {
        const createdSession = login(loginEmail, loginPassword);

        if (!createdSession) {
            setError('Неверная почта или пароль');
            return;
        }

        setError(null);

        navigate(
            createdSession.user.role === 'student'
                ? '/student'
                : '/',
            { replace: true }
        );
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        authorize(email, password);
    };

    const loginAsDemo = (role: UserRole) => {
        const credentials = demoCredentials[role];

        setEmail(credentials.email);
        setPassword(credentials.password);

        authorize(credentials.email, credentials.password);
    };

    return (
        <main className="auth-page">
            <section className="auth-card">
                <div className="auth-logo">
                    <AcademicCapIcon className="auth-logo__icon" />
                    <span>EduPlatform</span>
                </div>

                <div className="auth-heading">
                    <h1>Вход в систему</h1>
                    <p>Введите данные своей учётной записи</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <label className="auth-field">
                        <span>Электронная почта</span>

                        <input
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="example@edu.local"
                            autoComplete="username"
                            required
                        />
                    </label>

                    <label className="auth-field">
                        <span>Пароль</span>

                        <input
                            type="password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            placeholder="Введите пароль"
                            autoComplete="current-password"
                            required
                        />
                    </label>

                    {error ? (
                        <p className="auth-error">{error}</p>
                    ) : null}

                    <button
                        className="btn btn--primary auth-submit"
                        type="submit"
                    >
                        Войти
                    </button>
                </form>

                <div className="auth-divider">
                    <span>Демо-доступ</span>
                </div>

                <div className="auth-demo-buttons">
                    <button
                        className="auth-demo-button"
                        type="button"
                        onClick={() => loginAsDemo('teacher')}
                    >
                        <strong>Преподаватель</strong>
                        <span>Войти в кабинет преподавателя</span>
                    </button>

                    <button
                        className="auth-demo-button"
                        type="button"
                        onClick={() => loginAsDemo('student')}
                    >
                        <strong>Студент</strong>
                        <span>Войти в кабинет студента</span>
                    </button>
                </div>
            </section>
        </main>
    );
}