import type { WidgetInfo } from './types';

/**
 * Хранилище текущего контекста виджета.
 * Заполняется через setInfo() до монтирования компонента.
 */

let currentInfo: WidgetInfo | null = null;

export function storeWidgetInfo(info: WidgetInfo): void {
  currentInfo = info;
}

export function getWidgetInfo(): WidgetInfo | null {
  return currentInfo;
}

export function clearWidgetInfo(): void {
  currentInfo = null;
}

/**
 * Возвращает контекст или бросает ошибку — для мест,
 * где контекст обязан быть установлен.
 */
export function requireWidgetInfo(): WidgetInfo {
  if (!currentInfo) {
    throw new Error(
      '[eduplatform-widget] setInfo() не был вызван перед монтированием виджета.'
    );
  }
  return currentInfo;
}
