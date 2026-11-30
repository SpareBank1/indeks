/**
 * Flytter breakpointene til Tailwind-skalaen: sm 640, md 768, lg 1024, xl 1280, 2xl 1536.
 *
 * Gamle navn flyttes ett trinn opp med samme px (ix-sm-* på 768 blir ix-md-*), og
 * 1600 blir 1536. ix-max-w-* og --ix-breakpoint-* flyttes på samme måte. Nytt er
 * en sm-blokk på 640 (kopi av 768-blokken) og ix-max-w-sm. Bare den gamle xl
 * (1600) endrer bredde, til 2xl (1536).
 *
 * Kjøres på filene slik de er på main før endringen. Ved merge-konflikt: ta den
 * andres versjon av filene og kjør på nytt. CSS-filer som allerede har en
 * 640-blokk, hoppes over. Tekstfilene har ingen slik markør.
 *
 *   indeks-utils/node_modules/.bin/tsx scripts/migrering/breakpoints-tailwind.ts
 */
import { readFileSync, writeFileSync } from 'fs';

const CSS = ['flex', 'grid', 'gap', 'margin', 'padding', 'size'].map((f) => `indeks-utils/css/${f}.css`);
const TEKST = [
    'indeks-css/css/components/modal.css',
    'indeks-docs/docs/hjem.mdx',
    'indeks-docs/docs/monstre-og-maler/layout.mdx',
    'indeks-docs/docs/komponenter/primitives/grid.mdx',
    'indeks-docs/docs/utility-klasser/oversikt.mdx',
    'indeks-docs/docs/adr/ADR-DS-009-css-only-styling.mdx',
    'indeks-eksempel/src/pages/openPages/ResponsivLayout.tsx',
    'indeks-eksempel/src/pages/openPages/ResponsivSpacing.tsx',
    'indeks-eksempel/src/pages/openPages/FormValidering.tsx',
    'indeks-eksempel/src/pages/pm/RegistrerBetaling.tsx',
    'indeks-eksempel/src/pages/pm/oversikt/Oversikt.tsx',
    'indeks-eksempel/src/pages/pm/betaling/Betaling.tsx',
];

const BREAKPOINTS = {
    breakpoint: {
        _property: 'width',
        sm: { value: '640px', description: 'Stor mobil og liggende mobil.' },
        md: { value: '768px', description: 'Nettbrett.' },
        lg: { value: '1024px', description: 'Liggende nettbrett og liten laptop.' },
        xl: { value: '1280px', description: 'Desktop.' },
        '2xl': { value: '1536px', description: 'Stor desktop.' },
    },
};

// Øverste trinn først, så ingenting flyttes to ganger.
const TRINN: [string, string][] = [
    ['xl', '2xl'],
    ['lg', 'xl'],
    ['md', 'lg'],
    ['sm', 'md'],
];

function flyttNavn(s: string): string {
    for (const [fra, til] of TRINN) {
        s = s.replace(new RegExp(`(?<![\\w-])ix-${fra}-`, 'g'), `ix-${til}-`);
        s = s.replace(new RegExp(`ix-max-w-${fra}(?![\\w-])`, 'g'), `ix-max-w-${til}`);
        s = s.replace(new RegExp(`--ix-breakpoint-${fra}(?![\\w-])`, 'g'), `--ix-breakpoint-${til}`);
    }
    return s;
}

function blokk(s: string, px: number): string | undefined {
    const start = s.indexOf(`@media (min-width: ${px}px) {`);
    if (start === -1) return undefined;
    return s.slice(start, s.indexOf('\n}\n', start) + 2);
}

for (const fil of CSS) {
    let s = readFileSync(fil, 'utf8');
    if (s.includes('@media (min-width: 640px)')) {
        console.log(`hopper over ${fil}: har allerede 640-blokk`);
        continue;
    }
    s = flyttNavn(s).replace('@media (min-width: 1600px)', '@media (min-width: 1536px)');
    const md = blokk(s, 768);
    if (!md) throw new Error(`${fil}: fant ikke 768-blokken`);
    const sm = md.replace('@media (min-width: 768px)', '@media (min-width: 640px)').replace(/(?<![\w-])ix-md-/g, 'ix-sm-');
    s = s.replace(md, `${sm}\n\n${md}`);
    if (fil.endsWith('size.css')) {
        const maxMd = '.ix-max-w-md {\n    max-width: var(--ix-breakpoint-md);\n}\n';
        if (!s.includes(maxMd)) throw new Error(`${fil}: fant ikke .ix-max-w-md`);
        s = s.replace(maxMd, `${maxMd.replaceAll('md', 'sm')}\n${maxMd}`);
    }
    writeFileSync(fil, s);
    console.log(`oppdatert ${fil}`);
}

writeFileSync('indeks-tokens/tokens/breakpoints.json', JSON.stringify(BREAKPOINTS, null, 4) + '\n');
console.log('oppdatert indeks-tokens/tokens/breakpoints.json');

for (const fil of TEKST) {
    const før = readFileSync(fil, 'utf8');
    const etter = flyttNavn(før);
    if (etter !== før) writeFileSync(fil, etter);
    console.log(`${etter === før ? 'uendret' : 'oppdatert'} ${fil}`);
}
