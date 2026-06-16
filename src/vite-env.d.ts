/// <reference types="vite/client" />

// Типы для импорта CSS как строки через ?inline
declare module '*.css?inline' {
  const css: string;
  export default css;
}
