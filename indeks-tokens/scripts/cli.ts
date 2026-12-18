// Pakkens bin: npx @sb1/indeks-tokens build-colors … | build-scale …

import { main } from './kommandoer';

declare const __PKG_VERSION__: string;
const versjon = typeof __PKG_VERSION__ !== 'undefined' ? __PKG_VERSION__ : 'dev';

process.exitCode = main(process.argv.slice(2), { versjon });
