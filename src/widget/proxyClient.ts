import type { ProxyOptions } from './types';

const API_BASE_URL = '/api/v1';

/**
 * Минимальный тип, который мы ожидаем от прокси-пакета платформы.
 * Реальный пакет устанавливается как локальная зависимость и
 * экспортирует функцию с такой же сигнатурой.
 */
type ProxyFn = (options: ProxyOptions) => Promise<Response>;

/**
 * Пытается найти прокси-функцию платформы.
 * Если пакет не установлен (dev / тесты) — падает обратно на нативный fetch.
 */
function resolveProxyFn(): ProxyFn {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const proxyModule = require('platform-proxy');
    if (typeof proxyModule?.proxyRequest === 'function') {
      return proxyModule.proxyRequest as ProxyFn;
    }
    if (typeof proxyModule?.default === 'function') {
      return proxyModule.default as ProxyFn;
    }
  } catch {
    // пакет не установлен — используем нативный fetch
  }

  // Fallback: прямой fetch (dev-режим без прокси)
  return async (options: ProxyOptions): Promise<Response> => {
    const { url, method, data } = options.requestData;

    const isFormData = data instanceof FormData;

    const headers: Record<string, string> = {
      ...options.headers,
    };

    if (!isFormData) {
      headers['Content-Type'] = options.headers.contentType || 'application/json';
    } else {
      // При FormData Content-Type выставляет сам браузер (с boundary)
      delete headers['Content-Type'];
      delete headers['contentType'];
    }

    // убираем camelCase-дубль, который шлём только в ProxyOptions
    delete headers['contentType'];

    return fetch(url, {
      method,
      headers,
      body: data instanceof FormData
        ? data
        : data !== undefined
          ? JSON.stringify(data)
          : undefined,
    });
  };
}

const proxyRequest = resolveProxyFn();

// ─── Публичный клиент ─────────────────────────────────────────────────────────

export interface ApiContext {
  userId: number;
  role: string;
  boardId: number;
  widgetId: number;
  /** JWT-токен авторизации (устанавливается через setInfo) */
  token?: string;
}

export async function proxyApiRequest<T>(
  path: string,
  options: RequestInit = {},
  context: ApiContext,
): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const isFormData = options.body instanceof FormData;

  const proxyOptions: ProxyOptions = {
    headers: {
      authorization: context.token ? `Bearer ${context.token}` : '',
      contentType: isFormData ? 'multipart/form-data' : 'application/json',
      'X-User-Id': String(context.userId),
      'X-User-Role': context.role,
      'X-Board-Id': String(context.boardId),
      'X-Widget-Id': String(context.widgetId),
    },
    requestData: {
      url,
      method: (options.method as ProxyOptions['requestData']['method']) ?? 'GET',
      data: isFormData ? options.body : options.body
        ? JSON.parse(options.body as string)
        : undefined,
    },
  };

  const response = await proxyRequest(proxyOptions);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `API error: ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
