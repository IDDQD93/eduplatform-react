/**
 * eduplatform-widget
 *
 * Публичный API npm-пакета.
 * Хост-платформа импортирует отсюда всё необходимое.
 */

// ── Главный компонент-нода ────────────────────────────────────────────────────
export { default as EduPlatformWidget } from './EduPlatformWidget';

// ── Типы ──────────────────────────────────────────────────────────────────────
export type {
  WidgetInfo,
  WidgetConfigUpdate,
  WidgetDelete,
  WidgetSnapshot,
  BackendBoard,
  AccessType,
  ProxyOptions,
} from './types';

// ── setInfo — вызвать до монтирования компонента ──────────────────────────────
import { storeWidgetInfo } from './widgetContext';
import { dispatchWidgetUpdated } from './dispatchWidgetUpdated';
import { initStatService, sendMetrics } from './statService';
import type { WidgetInfo, WidgetDelete } from './types';

/**
 * Передаёт виджету контекст: кто работает, на какой доске, какой widgetId.
 * Должен быть вызван ПЕРЕД рендером <EduPlatformWidget />.
 *
 * @example
 * setInfo({
 *   widgetId: 42,
 *   userId: 7,
 *   role: 'teacher',
 *   board: { Id: 1, Name: 'Главная', ParentId: 0, AccessType: 'private' },
 *   config: '{}',
 * });
 */
export function setInfo(info: WidgetInfo): void {
  storeWidgetInfo(info);
  // Отправляем метрики при каждом открытии виджета
  void initStatService().then(() =>
    sendMetrics({
      event: 'widget_opened',
      widgetId: info.widgetId,
      userId: info.userId,
      role: info.role,
      boardId: info.board.Id,
    }),
  );
}

/**
 * Вызвать когда виджет удаляется с доски.
 * Отправляет финальные метрики и очищает локальное состояние.
 *
 * @example
 * onWidgetDelete(42);
 */
export function onWidgetDelete(widgetId: number): void {
  const detail: WidgetDelete = { id: widgetId };

  void sendMetrics({ event: 'widget_deleted', widgetId });

  if (typeof document !== 'undefined') {
    document.dispatchEvent(
      new CustomEvent('widget:deleted', {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
  }
}

// Переэкспортируем для удобства — хост может вручную триггерить обновление
export { dispatchWidgetUpdated };
