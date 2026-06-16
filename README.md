# eduplatform-widget

Виджет EduPlatform для встраивания на доски `@xyflow/react`. Предоставляет полноценный интерфейс проверки заданий и тестов (преподаватель + студент) в виде одной ноды.

## Установка

```bash
npm install eduplatform-widget
```

### Peer-зависимости

Хост-приложение должно иметь установленными:

```bash
npm install react@^19.0.0 react-dom@^19.0.0 react-router-dom@^6.0.0 @xyflow/react@^12.6.0
```

---

## Быстрый старт

```tsx
import { ReactFlow } from '@xyflow/react';
import { EduPlatformWidget, setInfo } from 'eduplatform-widget';

// 1. До рендера доски — передать контекст виджета
setInfo({
  widgetId: 42,
  userId: 7,
  role: 'teacher', // или 'student'
  board: {
    Id: 1,
    Name: 'Курс React',
    ParentId: 0,
    AccessType: 'private',
  },
  config: '{}',
});

// 2. Зарегистрировать как тип ноды
const nodeTypes = {
  eduplatform: EduPlatformWidget,
};

// 3. Использовать в доске
function Board() {
  const nodes = [
    {
      id: '42',
      type: 'eduplatform',
      position: { x: 0, y: 0 },
      data: {},
    },
  ];

  return <ReactFlow nodes={nodes} nodeTypes={nodeTypes} />;
}
```

---

## API

### `setInfo(info: WidgetInfo): void`

Передаёт виджету контекст — кто открыл виджет, на какой доске, какая роль. **Обязательно вызывать до монтирования** `<EduPlatformWidget />` на доске.

```ts
interface WidgetInfo {
  widgetId: number;
  userId: number;
  role: string;
  board: BackendBoard;
  config: string;
}

interface BackendBoard {
  Id: number;
  Name: string;
  ParentId: number;
  AccessType: 'public' | 'private' | 'restricted';
}
```

Вызывается повторно при каждом открытии виджета (например, если пользователь переключился между досками).

---

### `onWidgetDelete(widgetId: number): void`

Вызывать когда нода виджета удаляется с доски. Виджет получает сигнал и может очистить связанные данные на своей стороне.

```ts
onWidgetDelete(42);
```

---

### `<EduPlatformWidget />`

React-компонент, совместимый с типом `NodeProps` из `@xyflow/react`. Рендерит весь интерфейс EduPlatform (дашборд, задания, тесты, проверка работ, чат) внутри одной ноды, изолированно от стилей хост-платформы (через Shadow DOM).

Подключается через `nodeTypes` стандартным для `@xyflow/react` способом — см. пример выше.

---

## Событие `widget:updated`

Виджет автоматически отправляет `CustomEvent` на `document` при любом значимом изменении состояния: создание/удаление задания, выставление оценки, принятие AI-оценки и т.д.

```ts
interface WidgetConfigUpdate {
  id: number;      // widgetId
  config: string;  // JSON-снапшот состояния виджета
}
```

Подписка на хост-стороне:

```ts
document.addEventListener('widget:updated', (event) => {
  const { id, config } = (event as CustomEvent<WidgetConfigUpdate>).detail;
  const snapshot = JSON.parse(config);
  // обновить состояние, перерисовать по сокетам и т.д.
});
```

---

## Прокси и авторизация

Все сетевые запросы виджета идут через прокси-модуль платформы (для валидации JWT). Если прокси-пакет не установлен в окружении — виджет автоматически переключается на обычный `fetch` (полезно для локальной разработки).

Формат запроса в прокси соответствует:

```ts
interface ProxyOptions {
  headers: {
    authorization: string;
    contentType: string;
    [key: string]: string;
  };
  requestData: {
    url: string;
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'HEADERS';
    params?: Record<string, string>;
    data?: any;
  };
}
```

---

## Сбор метрик (StatService)

Виджет автоматически регистрируется как модуль статистики при первом вызове `setInfo()` и отправляет базовые событийные метрики (открытие виджета, создание/удаление заданий, оценивание работ).

Токен модуля хранится в `sessionStorage` и не попадает в исходный код.

Лимиты сервиса статистики (на стороне платформы):
- 12 запросов / 60 минут на модуль
- Максимальный размер payload: 131072 байт
- При превышении лимита — `429` с заголовком `Retry-After`

---

## Локальная разработка

Если нужно запустить виджет отдельно от платформы (без `@xyflow/react` хоста):

```bash
npm install
npm run dev
```

Откроется `http://localhost:5173` — приложение в обычном браузерном режиме, без обёртки в ноду.

---

## Сборка

```bash
npm run build:lib
```

Создаёт в `dist/`:
- `eduplatform-widget.js` — ESM-бандл
- `eduplatform-widget.umd.cjs` — UMD-бандл
- `types/` — декларации TypeScript

`react`, `react-dom`, `react-router-dom` и `@xyflow/react` не включены в бандл (peer-зависимости) — хост-приложение предоставляет их сам.

---

## Структура виджета

| Роль | Возможности |
|---|---|
| Преподаватель | Создание заданий и тестов, проверка работ (вручную и через AI-оценку), архив, чат со студентами |
| Студент | Просмотр заданий, прохождение тестов, отправка работ, просмотр результатов, чат с преподавателем |

---

## Требования окружения

- React 19+
- @xyflow/react 12.6.0+
- Node.js 18+ (для сборки)
