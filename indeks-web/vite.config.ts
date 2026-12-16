import { resolve } from 'path';
import { defineConfig, mergeConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { sharedConfig } from '../vite.shared.js';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
    const isCdn = mode === 'cdn';

    return mergeConfig(sharedConfig, {
        plugins: isCdn
            ? []
            : [
                  dts({
                      include: ['lib', 'index.ts'],
                      // locale.ts er intern og importerer typer fra språkpakka, som ikke er en avhengighet for konsumenten.
                      exclude: ['**/*.test.ts', 'lib/utils/locale.ts'],
                      compilerOptions: {
                          allowImportingTsExtensions: false,
                      },
                  }),
              ],
        build: {
            lib: {
                entry: resolve(import.meta.dirname, 'index.ts'),
                formats: ['es'],
                fileName: 'index',
            },
            outDir: isCdn ? 'dist/cdn' : 'dist/npm',
            minify: isCdn,
            copyPublicDir: false,
        },
        resolve: {
            alias: {
                '@': resolve(import.meta.dirname, 'lib'),
            },
        },
    });
});
