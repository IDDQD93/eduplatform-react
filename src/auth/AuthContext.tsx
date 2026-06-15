import {
    createContext,
    useContext,
    useMemo,
    useState,
    type ReactNode,
} from 'react';

export type UserRole = 'teacher' | 'student';

export type AuthUser = {
    id: number;
    name: string;
    email: string;
    role: UserRole;
};

export type AuthSession = {
    user: AuthUser;
    boardId: number;
    widgetId: number;
};

type DemoAccount = AuthUser & {
    password: string;
};

type AuthContextValue = {
    session: AuthSession | null;
    login: (email: string, password: string) => AuthSession | null;
    logout: () => void;
};

const AUTH_STORAGE_KEY = 'eduplatform-auth';

const demoAccounts: DemoAccount[] = [
    {
        id: 1,
        name: 'Фамилия И. О.',
        email: 'teacher@edu.local',
        password: 'teacher',
        role: 'teacher',
    },
    {
        id: 2,
        name: 'Фамилия И. О.',
        email: 'student@edu.local',
        password: 'student',
        role: 'student',
    },
];

function readStoredSession(): AuthSession | null {
    try {
        const storedSession = localStorage.getItem(AUTH_STORAGE_KEY);

        if (!storedSession) {
            return null;
        }

        return JSON.parse(storedSession) as AuthSession;
    } catch {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        return null;
    }
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<AuthSession | null>(
        readStoredSession
    );

    const login = (email: string, password: string) => {
        const normalizedEmail = email.trim().toLowerCase();

        const account = demoAccounts.find(
            (item) =>
                item.email === normalizedEmail &&
                item.password === password
        );

        if (!account) {
            return null;
        }

        const newSession: AuthSession = {
            user: {
                id: account.id,
                name: account.name,
                email: account.email,
                role: account.role,
            },
            boardId: 1,
            widgetId: 1,
        };

        localStorage.setItem(
            AUTH_STORAGE_KEY,
            JSON.stringify(newSession)
        );

        setSession(newSession);

        return newSession;
    };

    const logout = () => {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        setSession(null);
    };

    const value = useMemo(
        () => ({
            session,
            login,
            logout,
        }),
        [session]
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth должен использоваться внутри AuthProvider');
    }

    return context;
}