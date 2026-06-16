import { memo, useEffect, useRef } from 'react';
import type { FC } from 'react';
import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import ReactDOM from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';

import App from '../App';
import { AuthProvider } from '../auth/AuthContext';
import { getWidgetInfo } from './widgetContext';
import { dispatchWidgetUpdated } from './dispatchWidgetUpdated';
import { initStatService } from './statService';

// CSS инлайнится в JS при сборке — не нужен отдельный файл

// но изолированный TS-чекер vite-plugin-dts его не подхватывает
import widgetStyles from '../styles.css?inline';

/**
 * Нода EduPlatform для @xyflow/react.
 *
 * Монтирует приложение в Shadow DOM чтобы стили платформы
 * и виджета не конфликтовали. CSS инлайнится в бандл.
 * Навигация работает через MemoryRouter (не зависит от URL).
 */
const EduPlatformWidget: FC<NodeProps> = () => {
  const hostRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<ReactDOM.Root | null>(null);

  useEffect(() => {
    if (!hostRef.current) return;

    // ── Shadow DOM ──────────────────────────────────────────────────────────
    const shadow = hostRef.current.attachShadow({ mode: 'open' });

    // Инлайн-стили — работают без внешних файлов в любом окружении
    const style = document.createElement('style');
    style.textContent = widgetStyles;
    shadow.appendChild(style);

    // Контейнер для React
    const container = document.createElement('div');
    container.id = 'eduplatform-widget-root';
    container.style.cssText = 'width:100%;height:100%;overflow:auto;';
    shadow.appendChild(container);

    // ── React root ──────────────────────────────────────────────────────────
    const root = ReactDOM.createRoot(container);
    rootRef.current = root;

    // MemoryRouter: история в памяти, не зависит от window.location
    // и корректно работает внутри Shadow DOM
    root.render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>,
    );

    void initStatService();
    dispatchWidgetUpdated();

    return () => {
      root.unmount();
      rootRef.current = null;
    };
  }, []);

  const info = getWidgetInfo();

  return (
    <div
      className="dragHandle__custom"
      style={{ width: '100%', height: '100%', position: 'relative' }}
    >
      {/* Заголовок-хэндл — за него таскают ноду по доске */}
      <div
        style={{
          padding: '4px 8px',
          background: 'var(--color-primary, #4f46e5)',
          color: '#fff',
          fontSize: 12,
          fontWeight: 600,
          borderRadius: '4px 4px 0 0',
          userSelect: 'none',
          cursor: 'grab',
        }}
      >
        EduPlatform
        {info ? ` · виджет #${info.widgetId}` : ''}
      </div>

      {/* Область приложения */}
      <div
        ref={hostRef}
        style={{
          width: '100%',
          height: 'calc(100% - 24px)',
          overflow: 'hidden',
          borderRadius: '0 0 4px 4px',
          border: '1px solid var(--color-border, #e5e7eb)',
          borderTop: 'none',
        }}
      />

      <Handle type="target" position={Position.Left} style={{ zIndex: 100 }} />
      <Handle type="source" position={Position.Right} style={{ zIndex: 100 }} />
    </div>
  );
};

export default memo(EduPlatformWidget);
