#!/usr/bin/env node

// Sjekker at treeshaking virker for det bygde biblioteket i dist/.
// Bundler en app som bare importerer én komponent, og en som importerer alt,
// og feiler hvis den lille appen blir for stor i forhold til hele biblioteket.
//
// Grensen er relativ, så sjekken tåler at komponentene vokser. Uten
// treeshaking ligger én komponent på rundt 80 % av hele biblioteket.
// Med treeshaking ligger den på under 10 %.
//
// Kjør etter `pnpm build`: pnpm --filter @sb1/indeks-react check-treeshaking

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';

const DIST = resolve(import.meta.dirname, '../dist/main.js');
const MAX_ANDEL = 0.25;

const INNGANGER = {
    Button: `import { Button } from '@sb1/indeks-react'; console.log(Button);`,
    TextField: `import { TextField } from '@sb1/indeks-react'; console.log(TextField);`,
    alt: `import * as Indeks from '@sb1/indeks-react'; console.log(Indeks);`,
};

const tmp = mkdtempSync(join(tmpdir(), 'indeks-treeshaking-'));

async function gzipStorrelse(navn, kode) {
    const entry = join(tmp, `${navn}.js`);
    writeFileSync(entry, kode);
    const resultat = await build({
        configFile: false,
        logLevel: 'error',
        resolve: { alias: { '@sb1/indeks-react': DIST } },
        build: {
            write: false,
            minify: true,
            lib: { entry, formats: ['es'], fileName: navn },
            rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime'] },
        },
    });
    const output = (Array.isArray(resultat) ? resultat[0] : resultat).output;
    const kodeUt = output
        .filter((f) => f.type === 'chunk')
        .map((f) => f.code)
        .join('');
    return gzipSync(kodeUt).length;
}

try {
    const storrelser = {};
    for (const [navn, kode] of Object.entries(INNGANGER)) {
        storrelser[navn] = await gzipStorrelse(navn, kode);
    }

    let feil = false;
    for (const navn of Object.keys(INNGANGER).filter((n) => n !== 'alt')) {
        const andel = storrelser[navn] / storrelser.alt;
        const ok = andel <= MAX_ANDEL;
        feil ||= !ok;
        console.log(
            `${ok ? '✓' : '✗'} { ${navn} }: ${storrelser[navn]} B gzip, ${Math.round(andel * 100)} % av hele biblioteket (${storrelser.alt} B)`
        );
    }

    if (feil) {
        console.error(
            `\nTreeshaking virker ikke: én komponent drar med seg mer enn ${MAX_ANDEL * 100} % av biblioteket.` +
                `\nSjekk at "sideEffects": false står i package.json, og at vite.config.ts bygger med preserveModules.`
        );
        process.exitCode = 1;
    }
} finally {
    rmSync(tmp, { recursive: true, force: true });
}
