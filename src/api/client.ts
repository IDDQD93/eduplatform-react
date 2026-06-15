export type ApiRole = 'teacher' | 'student';

export type ApiContext = {
    userId: number;
    role: ApiRole;
    boardId: number;
    widgetId: number;
};

const API_BASE_URL = '/api/v1';

export const teacherApiContext: ApiContext = {
    userId: 1,
    role: 'teacher',
    boardId: 1,
    widgetId: 1,
};

export const studentApiContext: ApiContext = {
    userId: 2,
    role: 'student',
    boardId: 1,
    widgetId: 1,
};

// Оставляем старое имя, чтобы не сломать уже написанный преподавательский код
export const defaultApiContext = teacherApiContext;

export async function apiRequest<T>(
    path: string,
    options: RequestInit = {},
    context: ApiContext = defaultApiContext
): Promise<T> {
    const isFormData = options.body instanceof FormData;

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
            'X-User-Id': String(context.userId),
            'X-User-Role': context.role,
            'X-Board-Id': String(context.boardId),
            'X-Widget-Id': String(context.widgetId),
            ...options.headers,
        },
    });

    if (!response.ok) {
        const errorText = await response.text();

        throw new Error(errorText || `API error: ${response.status}`);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json();
}