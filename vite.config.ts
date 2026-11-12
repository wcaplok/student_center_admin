import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    base: '/',
    plugins: [react()],
    resolve: { alias: { '@': path.resolve(__dirname, 'src') }, dedupe: ['react', 'react-dom'] },
    server: {
      host: '127.0.0.1', port: Number(env.VITE_PORT) || 5173, strictPort: true,
      proxy: { '/api': { target: env.API_PROXY_TARGET || 'http://127.0.0.1:3000', changeOrigin: true } },
    },
    preview: { port: 4173, proxy: { '/api': { target: env.API_PROXY_TARGET || 'http://127.0.0.1:3000', changeOrigin: true } } },
    css: { preprocessorOptions: { scss: { api: 'modern' }, sass: { api: 'modern' } } },
    build: { outDir: 'dist' },
  };
});
