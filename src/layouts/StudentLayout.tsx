import { NavLink, Outlet } from 'react-router-dom';

import { AcademicCapIcon } from '../components/icons/AcademicCapIcon';
import { ArchiveIcon } from '../components/icons/ArchiveIcon';
import { AssignmentsIcon } from '../components/icons/AssignmentsIcon';
import { HomeIcon } from '../components/icons/HomeIcon';
import { MessagesIcon } from '../components/icons/MessagesIcon';
import { SettingsIcon } from '../components/icons/SettingsIcon';
import { StudentsIcon } from '../components/icons/StudentsIcon';
import { UserAvatarIcon } from '../components/icons/UserAvatarIcon';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const studentNavItems = [
    {
        to: '/student',
        label: 'Главная',
        icon: <HomeIcon />,
        end: true,
    },
    {
        to: '/student/assignments',
        label: 'Задания',
        icon: <AssignmentsIcon />,
    },
    {
        to: '/student/archive',
        label: 'Архив',
        icon: <ArchiveIcon />,
    },
    {
        to: '/student/messages',
        label: 'Сообщения',
        icon: <MessagesIcon />,
    },
    {
        to: '/student/teachers',
        label: 'Преподаватели',
        icon: <StudentsIcon />,
    },
    {
        to: '/student/settings',
        label: 'Настройки',
        icon: <SettingsIcon />,
    },
];

export function StudentLayout() {
    const navigate = useNavigate();
    const { session, logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    return (
        <div className="app-layout student-app" id="student-app">
            <aside className="sidebar">
                <div className="sidebar__header">
                    <NavLink className="logo" to="/student" aria-label="EduPlatform — главная">
                        <AcademicCapIcon className="logo__icon" />

                        <span className="logo__text">EduPlatform</span>
                    </NavLink>
                </div>

                <nav className="sidebar__nav" aria-label="Навигация студента">
                    <ul className="nav__list" role="list">
                        {studentNavItems.map((item) => (
                            <li className="nav__item" key={item.to}>
                                <NavLink
                                    to={item.to}
                                    end={item.end}
                                    className={({ isActive }) =>
                                        `nav__link${isActive ? ' nav__link--active' : ''}`
                                    }
                                >
                                    <span className="nav__icon" aria-hidden="true">
                                        {item.icon}
                                    </span>

                                    <span>{item.label}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="sidebar__user">
                    <span className="user-avatar" aria-hidden="true">
                        <UserAvatarIcon />
                    </span>

                    <div className="user-info">
                        <span className="user-name">
                            {session?.user.name ?? 'Студент'}
                        </span>
                        <span className="user-role">Студент</span>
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

            <main className="main-content" id="studentMainContent" role="main">
                <Outlet />
            </main>
        </div>
    );
}