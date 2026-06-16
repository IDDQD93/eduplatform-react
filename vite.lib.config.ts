import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';

export default defineConfig({
  plugins: [
    react(),
    dts({
      include: ['src/widget'],
      outDir: 'dist/types',
    }),
  ],

  // Разрешаем импорт CSS как строки через ?inline
  // Vite поддерживает это из коробки, но нужно явно указать
  // assetsInclude чтобы CSS не выносился отдельным файлом в lib-режиме
  css: {
    // В lib-режиме CSS с ?inline вшивается в JS — отдельный файл не нужен
    modules: {
      localsConvention: 'camelCase',
    },
  },

  build: {
    lib: {
      entry: resolve(__dirname, 'src/widget/index.ts'),
      name: 'EduPlatformWidget',
      fileName: 'eduplatform-widget',
      formats: ['es', 'umd'],
    },

    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        'react-router-dom',
        '@xyflow/react',
      ],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react/jsx-runtime': 'ReactJSXRuntime',
          'react-router-dom': 'ReactRouterDOM',
          '@xyflow/react': 'XYFlow',
        },
      },
    },

    sourcemap: true,
  },

  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
});
