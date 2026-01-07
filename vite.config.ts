/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { comlink } from 'vite-plugin-comlink';
import { visualizer } from 'rollup-plugin-visualizer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY || env.API_KEY),
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      proxy: {
        // AI SDK routes - forward to Google API with API key
        '/api/gemini/models': {
          target: 'https://generativelanguage.googleapis.com/v1beta',
          changeOrigin: true,
          rewrite: (path) => path.replace('/api/gemini', ''),
          configure: (proxy, options) => {
            proxy.on('proxyReq', (proxyReq, req, res) => {
              // Inject API key from environment
              const apiKey = env.GEMINI_API_KEY;
              if (apiKey) {
                // Add API key as query parameter
                const url = new URL(proxyReq.path, 'https://generativelanguage.googleapis.com');
                url.searchParams.set('key', apiKey);
                proxyReq.path = url.pathname + url.search;
              }
            });
          },
        },
        // Legacy proxy for old @google/genai calls (Cloud Run function)
        '/api/gemini': {
          target: 'http://localhost:8080',
          changeOrigin: true,
          rewrite: (path) => '/',
        },
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            'vendor-motion': ['framer-motion'],
            'vendor-icons': ['lucide-react'],
          },
        },
      },
    },
    plugins: [
      comlink(),
      react(),
      visualizer({
        filename: 'reports/stats.html',
        gzipSize: true,
        brotliSize: true,
      }),
    ],
    worker: {
      format: 'es',
      plugins: () => [comlink()],
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './'),
      }
    }
  };
});