import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';

import App from './App';
import { AuthProvider } from './auth/AuthContext';
import './styles.css';

/*
 * В режиме разработки удаляем ранее зарегистрированные service worker
 * и очищаем созданные ими кэши, чтобы Vite HMR работал без Ctrl + F5.
 */
if (import.meta.env.DEV) {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) =>
        Promise.all(
          registrations.map((registration) =>
            registration.unregister()
          )
        )
      )
      .catch((error) => {
        console.error('Не удалось удалить service worker:', error);
      });
  }

  if ('caches' in window) {
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames.map((cacheName) =>
            caches.delete(cacheName)
          )
        )
      )
      .catch((error) => {
        console.error('Не удалось очистить кэш:', error);
      });
  }
}

/*
 * Service worker нужен только в production-сборке.
 */
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .catch((error) => {
        console.error('Не удалось зарегистрировать service worker:', error);
      });
  });
}

ReactDOM.createRoot(
  document.getElementById('root')!
).render(
  <React.StrictMode>
    <HashRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </HashRouter>
  </React.StrictMode>
);
