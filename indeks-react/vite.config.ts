import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { mergeConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { sharedConfig } from '../vite.shared.js';

// https://vite.dev/config/
export default mergeConfig(sharedConfig, {
    plugins: [
        react(),
        dts({
            include: ['lib'],
            exclude: ['**/*.test.ts', '**/*.test.tsx', '**/*.sync.ts', '**/test-events.ts'],
            entryRoot: 'lib',
            compilerOptions: {
                allowImportingTsExtensions: false,
            },
        }),
    ],
    build: {
        lib: {
            entry: resolve(__dirname, 'lib/main.ts'),
            formats: ['es'],
            fileName: 'main',
        },
        copyPublicDir: false,
        rollupOptions: {
            // React og språkpakka er avhengigheter i appen, så de bygges ikke inn.
            external: ['react', 'react-dom', 'react/jsx-runtime', /^@sb1\/indeks-locale/],
            // Én fil per modul, så bundleren i appen kan droppe komponenter som ikke
            // importeres. Sammen med "sideEffects": false i package.json.
            output: {
                preserveModules: true,
                preserveModulesRoot: 'lib',
                entryFileNames: '[name].js',
            },
        },
    },
    resolve: {
        alias: {
            '@': resolve(__dirname, 'lib'),
            '@sb1/indeks-css': resolve(__dirname, '../indeks-css'),
        },
    },
});
