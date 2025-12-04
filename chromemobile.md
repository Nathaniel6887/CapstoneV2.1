import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// ✅ Your local IP address (so other devices can connect)
const localIP = '192.168.11.211';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            ssr: 'resources/js/ssr.tsx',
            refresh: true,
        }),
        react(),
        tailwindcss(),
    ],
    esbuild: {
        jsx: 'automatic',
    },
    resolve: {
        alias: {
            'ziggy-js': resolve(__dirname, 'vendor/tightenco/ziggy'),
        },
    },
    server: {
        host: '0.0.0.0', // ✅ allows network access
        port: 5173,
        hmr: {
            host: localIP, // ✅ your machine's IP for HMR
        },
    },
});


APP_URL=http://192.168.11.211:8000
VITE_DEV_SERVER_HOST=192.168.11.211
