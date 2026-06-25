// @ts-ignore : Cannot find module vite or its corresponding type declarations
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');

    const port = parseInt(env.FRONTEND_PORT) || 9000;
    const apiUrl = env.VITE_API_URL || 'http://localhost:3000';

    return {
        plugins: [react()],
        server: {
            port,
            host: '0.0.0.0',
            proxy: {
                '/api': {
                    target: apiUrl,
                    changeOrigin: true,
                },
            },
        },
        build: {
            outDir: 'dist',
            sourcemap: true,
        },
        resolve: {
            alias: {
                '@': '/src',
            },
        },
    }
});