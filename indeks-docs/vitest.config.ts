import path from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    // tsconfig-en fra Docusaurus har `jsx: preserve`, som Vite ikke kan kjøre.
    oxc: { jsx: { runtime: 'automatic' } },
    resolve: {
        alias: { '@docusaurus/Link': path.resolve(__dirname, 'test/docusaurus-link.tsx') },
    },
});
