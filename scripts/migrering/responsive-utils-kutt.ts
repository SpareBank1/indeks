/**
 * Kutter de responsive utility-klassene ned til det appene faktisk trenger:
 * display (block, hidden, flex, grid), flex-retning og grid-kolonner.
 * Alle responsive display-klasser samles i display.css, så rekkefølgen mellom
 * filene ikke avgjør hvilken som vinner.
 *
 * Idempotent. Kjøres etter breakpoints-tailwind.ts:
 *   indeks-utils/node_modules/.bin/tsx scripts/migrering/responsive-utils-kutt.ts
 */
import { readFileSync, writeFileSync } from 'fs';
import path from 'path';

const css = path.resolve(import.meta.dirname, '../../indeks-utils/css');
const trinn = [
    ['sm', 640],
    ['md', 768],
    ['lg', 1024],
    ['xl', 1280],
    ['2xl', 1536],
] as const;

// Klasser som beholdes per fil, uten breakpoint-prefiks.
const behold: Record<string, RegExp | null> = {
    'flex.css': /^flex-(row|col)$/,
    'grid.css': /^(grid-cols-\d+|col-span-(\d+|full))$/,
    'gap.css': null,
    'margin.css': null,
    'padding.css': null,
    'size.css': null,
    'common.css': null,
};

const regel = /\n {4}\.ix-(sm|md|lg|xl|2xl)-([\w-]+) \{\n[^}]*\n {4}\}\n/g;

function mediaBlokk(innhold: string, px: number) {
    const hode = `@media (min-width: ${px}px) {`;
    const start = innhold.indexOf(hode);
    if (start === -1) return undefined;
    const slutt = innhold.indexOf('\n}\n', start) + 3;
    return { start, slutt, tekst: innhold.slice(start, slutt) };
}

function filtrer(innhold: string, test: RegExp | null): string {
    for (const [, px] of trinn) {
        const blokk = mediaBlokk(innhold, px);
        if (!blokk) continue;
        const regler = [...blokk.tekst.matchAll(regel)].filter((m) => test?.test(m[2]));
        const ny = regler.length
            ? `@media (min-width: ${px}px) {${regler.map((m) => m[0].replace(/\n$/, '')).join('\n')}\n}\n`
            : '';
        let etter = innhold.slice(blokk.slutt);
        if (!ny) etter = etter.replace(/^\n/, '');
        innhold = innhold.slice(0, blokk.start) + ny + etter;
    }
    return innhold.replace(/\n{3,}/g, '\n\n').replace(/\n+$/, '\n');
}

for (const [fil, test] of Object.entries(behold)) {
    const sti = path.join(css, fil);
    const før = readFileSync(sti, 'utf8');
    const etter = filtrer(før.replace('\n/* Responsiv tekstjustering */\n', '\n'), test);
    if (etter !== før) writeFileSync(sti, etter);
}

// display.css: block, hidden, flex og grid på alle breakpoints.
const display = `/* Responsiv display. Ligger etter flex.css og grid.css, så ix-md-hidden og
   ix-md-block vinner over ix-flex og ix-grid på samme element. */
${trinn
    .map(
        ([navn, px]) => `
@media (min-width: ${px}px) {
${(
    [
        ['block', 'block'],
        ['flex', 'flex'],
        ['grid', 'grid'],
        ['hidden', 'none'],
    ] as const
)
    .map(([klasse, verdi]) => `    .ix-${navn}-${klasse} {\n        display: ${verdi};\n    }`)
    .join('\n\n')}
}
`,
    )
    .join('')}`;
writeFileSync(path.join(css, 'display.css'), display);
