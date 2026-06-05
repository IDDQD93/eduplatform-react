export type UserRole = "teacher" | "student";

export type ApiContext = {
    userId: number;
    role: UserRole;
    boardId: number;
    widgetId: number;
};

export const defaultApiContext: ApiContext = {
    userId: 1,
    role: "teacher",
    boardId: 1,
    widgetId: 1,
};

const API_BASE_URL = "/api/v1";

export async function apiRequest<T>(
    path: string,
    options: RequestInit = {},
    context: ApiContext = defaultApiContext
): Promise<T> {
    const isFormData = options.body instanceof FormData;

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            "X-User-Id": String(context.userId),
            "X-User-Role": context.role,
            "X-Board-Id": String(context.boardId),
            "X-Widget-Id": String(context.widgetId),
            ...(isFormData ? {} : { "Content-Type": "application/json" }),
            ...options.headers,
        },
    });

    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `API error: ${response.status}`);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json() as Promise<T>;
}