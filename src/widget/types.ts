// ─── Типы платформы (приходят снаружи) ───────────────────────────────────────

export type AccessType = 'public' | 'private' | 'restricted';

export interface BackendBoard {
  Id: number;
  Name: string;
  ParentId: number;
  AccessType: AccessType;
}

export interface WidgetInfo {
  widgetId: number;
  userId: number;
  role: string;
  board: BackendBoard;
  /** JSON-строка с последним сохранённым состоянием виджета */
  config: string;
}

// ─── Событие widget:updated ───────────────────────────────────────────────────

export interface WidgetConfigUpdate {
  id: number;
  /** JSON-снапшот состояния виджета */
  config: string;
}

// ─── Удаление виджета ─────────────────────────────────────────────────────────

export interface WidgetDelete {
  id: number;
}

// ─── Снапшот состояния (то, что кладём в config) ─────────────────────────────

export interface WidgetSnapshot {
  widgetId: number;
  boardId: number;
  userId: number;
  role: string;
  updatedAt: string;
}

// ─── Прокси-модуль (внешний npm-пакет платформы) ─────────────────────────────

export interface ProxyOptions {
  headers: {
    authorization: string;
    contentType: string;
    [key: string]: string;
  };
  requestData: {
    url: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'HEADERS';
    params?: Record<string, string>;
    data?: unknown;
  };
}
