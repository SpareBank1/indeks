import { resolve } from 'path';
import { defineConfig, mergeConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { sharedConfig } from '../vite.shared.js';

export default defineConfig(
    mergeConfig(sharedConfig, {
        plugins: [
            dts({
                include: ['lib'],
                exclude: ['**/*.test.ts', '**/*.test.tsx'],
                entryRoot: 'lib',
                compilerOptions: {
                    allowImportingTsExtensions: false,
                },
            }),
        ],
        build: {
            lib: {
                entry: {
                    index: resolve(import.meta.dirname, 'lib/index.ts'),
                    react: resolve(import.meta.dirname, 'lib/react.tsx'),
                },
                formats: ['es'],
            },
            minify: false,
            copyPublicDir: false,
            rollupOptions: {
                external: ['react', 'react/jsx-runtime'],
            },
        },
    }),
);
