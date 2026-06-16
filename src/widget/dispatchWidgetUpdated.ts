import type { WidgetConfigUpdate, WidgetSnapshot } from './types';
import { getWidgetInfo } from './widgetContext';

/**
 * Отправляет событие widget:updated на document.
 * Вызывайте после любого значимого изменения состояния:
 * создание/удаление задания, оценивание работы и т.д.
 */
export function dispatchWidgetUpdated(extraData?: Record<string, unknown>): void {
  if (typeof document === 'undefined') return;

  const info = getWidgetInfo();
  if (!info) return;

  const snapshot: WidgetSnapshot = {
    widgetId: info.widgetId,
    boardId: info.board.Id,
    userId: info.userId,
    role: info.role,
    updatedAt: new Date().toISOString(),
    ...extraData,
  };

  const detail: WidgetConfigUpdate = {
    id: info.widgetId,
    config: JSON.stringify(snapshot),
  };

  document.dispatchEvent(
    new CustomEvent('widget:updated', {
      detail,
      bubbles: true,
      composed: true,
    }),
  );
}
