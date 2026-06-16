import { getWidgetInfo } from '../widget/widgetContext';
import { proxyApiRequest, type ApiContext } from '../widget/proxyClient';

export type ApiRole = 'teacher' | 'student';
export type { ApiContext };

const API_BASE_URL = '/api/v1';

// ─── Построение контекста из widgetContext ─────────────────────────────────────
//
// Всегда читаем актуальные данные из widgetContext — userId, boardId, widgetId
// приходят от платформы через setInfo() и могут быть разными для каждого
// экземпляра виджета. Роль переопределяется явно только там, где это нужно
// (студенческие запросы).

function buildContext(roleOverride?: ApiRole): ApiContext {
  const info = getWidgetInfo();

  if (info) {
    return {
      userId: info.userId,
      role: roleOverride ?? info.role,
      boardId: info.board.Id,
      widgetId: info.widgetId,
    };
  }

  // Fallback только для локального dev (npm run dev без setInfo)
  return {
    userId: roleOverride === 'student' ? 2 : 1,
    role: roleOverride ?? 'teacher',
    boardId: 1,
    widgetId: 1,
  };
}

// Динамические геттеры — читают актуальный контекст в момент запроса,
// а не при импорте модуля. Это важно: setInfo() может быть вызван
// позже чем импортируется client.ts.
export const teacherApiContext: ApiContext = new Proxy({} as ApiContext, {
  get(_target, prop: keyof ApiContext) {
    return buildContext('teacher')[prop];
  },
});

export const studentApiContext: ApiContext = new Proxy({} as ApiContext, {
  get(_target, prop: keyof ApiContext) {
    return buildContext('student')[prop];
  },
});

/** @deprecated используйте buildContext() напрямую */
export const defaultApiContext = teacherApiContext;

// ─── Основная функция запроса ──────────────────────────────────────────────────

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  contextOverride?: ApiContext,
): Promise<T> {
  const context = contextOverride ?? buildContext();

  // Пробуем через прокси-пакет платформы
  try {
    return await proxyApiRequest<T>(path, options, context);
  } catch (proxyError) {
    // Если это реальная HTTP-ошибка от сервера — пробрасываем
    if (
      proxyError instanceof Error &&
      proxyError.message.startsWith('API error:')
    ) {
      throw proxyError;
    }

    // Прокси-пакет не установлен (dev-режим) — прямой fetch через Vite proxy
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

    if (response.status === 204) return undefined as T;

    return response.json() as Promise<T>;
  }
}
