import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite는 React renderer만 빌드합니다. Electron 메인 프로세스는 tsc로 따로 컴파일.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    strictPort: true,
  },
});
