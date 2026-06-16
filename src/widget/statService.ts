import type { ProxyOptions } from './types';

const STATS_BASE_URL = '/api/stats';
const MODULE_NAME = 'eduplatform-widget';
const TOKEN_STORAGE_KEY = 'eduplatform_stats_token';

interface ModuleCreateResponse {
  moduleId: number;
  moduleName: string;
  isEnabled: boolean;
  token: string;
  tokenExpired: string;
}

interface MetricsSaveResponse {
  moduleId: number;
  metricId: number;
}

// ─── Хранение токена ───────────────────────────────────────────────────────────

let cachedToken: string | null = null;

function loadToken(): string | null {
  if (cachedToken) return cachedToken;
  try {
    cachedToken = sessionStorage.getItem(TOKEN_STORAGE_KEY);
    return cachedToken;
  } catch {
    return null;
  }
}

function saveToken(token: string): void {
  cachedToken = token;
  try {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // sessionStorage недоступен — держим только в памяти
  }
}

// ─── Общий запрос к Stats API ─────────────────────────────────────────────────

async function statsRequest<T>(
  path: string,
  method: ProxyOptions['requestData']['method'],
  token?: string,
  body?: unknown,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { 'X-Module-Token': token } : {}),
  };

  const response = await fetch(`${STATS_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 429) {
    const retryAfter = response.headers.get('Retry-After');
    throw new Error(
      `[StatService] Rate limit превышен. Retry-After: ${retryAfter ?? 'unknown'}s`,
    );
  }

  if (response.status === 401) {
    throw new Error('[StatService] Токен невалиден или истёк.');
  }

  if (response.status === 404) {
    throw new Error('[StatService] Метрики пока не сохранены.');
  }

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`[StatService] Ошибка ${response.status}: ${text}`);
  }

  if (response.status === 204) return undefined as T;

  return response.json() as Promise<T>;
}

// ─── Публичный API ─────────────────────────────────────────────────────────────

/**
 * Регистрирует модуль и сохраняет токен.
 * Безопасно вызывать повторно — если токен уже есть, пропускает.
 */
export async function initStatService(): Promise<void> {
  if (loadToken()) return; // уже инициализирован

  try {
    const data = await statsRequest<ModuleCreateResponse>(
      '/module/create',
      'POST',
      undefined,
      { moduleName: MODULE_NAME },
    );

    saveToken(data.token);
    console.info(`[StatService] Модуль зарегистрирован. moduleId=${data.moduleId}`);
  } catch (error) {
    console.error('[StatService] Не удалось зарегистрировать модуль:', error);
  }
}

/**
 * Отправляет метрики на сервер.
 * Размер payload не должен превышать 131072 байт.
 */
export async function sendMetrics(payload: Record<string, unknown>): Promise<void> {
  const token = loadToken();

  if (!token) {
    console.warn('[StatService] Токен не найден, вызовите initStatService() сначала.');
    return;
  }

  const body = { ...payload, updatedAt: new Date().toISOString() };
  const bodyStr = JSON.stringify(body);

  if (bodyStr.length > 131072) {
    console.warn('[StatService] Payload превышает лимит 131072 байт, метрики не отправлены.');
    return;
  }

  try {
    const result = await statsRequest<MetricsSaveResponse>(
      '/module/metrics',
      'PUT',
      token,
      body,
    );

    console.info(`[StatService] Метрики сохранены. metricId=${result.metricId}`);
  } catch (error) {
    if (error instanceof Error && error.message.includes('401')) {
      // Токен протух — сбрасываем, при следующем вызове перерегистрируемся
      cachedToken = null;
      try { sessionStorage.removeItem(TOKEN_STORAGE_KEY); } catch { /* ignore */ }
    }
    console.error('[StatService] Не удалось отправить метрики:', error);
  }
}

/**
 * Читает последние сохранённые метрики.
 */
export async function readMetrics(): Promise<unknown> {
  const token = loadToken();

  if (!token) {
    console.warn('[StatService] Токен не найден, вызовите initStatService() сначала.');
    return null;
  }

  return statsRequest<unknown>('/module/metrics', 'GET', token);
}
