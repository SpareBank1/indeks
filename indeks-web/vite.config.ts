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
                      exclude: ['**/*.test.ts'],
                      compilerOptions: {
                          allowImportingTsExtensions: false,
                      },
                  }),
              ],
        build: {
            lib: {
                // CDN: én modul som også eksporterer formatterne. npm: egen inngang
                // for formatterne, som ikke registrerer elementer når den importeres.
                entry: isCdn
                    ? resolve(__dirname, 'index.ts')
                    : { index: resolve(__dirname, 'index.ts'), formatters: resolve(__dirname, 'lib/formatters/index.ts') },
                formats: ['es'],
                fileName: (_format: string, name: string) => `${name}.js`,
            },
            outDir: isCdn ? 'dist/cdn' : 'dist/npm',
            minify: isCdn,
            copyPublicDir: false,
        },
        resolve: {
            alias: {
                '@': resolve(__dirname, 'lib'),
            },
        },
    });
});
