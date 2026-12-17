import { readFileSync, readdirSync } from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';
import breakpoints from '../../../../../indeks-tokens/tokens/breakpoints.json';

// Hver responsiv klasse skal finnes på alle breakpoints, med prefikset som hører til bredden.
const dir = path.resolve(__dirname, '../../../../css');
const trinn = Object.entries(breakpoints.breakpoint).filter(([navn]) => !navn.startsWith('_')) as [
    string,
    { value: string },
][];

function klasser(css: string, px: string): string[] | undefined {
    const start = css.indexOf(`@media (min-width: ${px}) {`);
    if (start === -1) return undefined;
    const blokk = css.slice(start, css.indexOf('\n}\n', start));
    return [...blokk.matchAll(/\.ix-([\w-]+?)-([\w-]+) \{/g)].map((m) => `${m[1]}|${m[2]}`);
}

const filer = readdirSync(dir).filter((f) => f.endsWith('.css') && /\.ix-(sm|md|lg|xl|2xl)-/.test(readFileSync(path.join(dir, f), 'utf8')));

describe.each(filer)('%s', (fil) => {
    const css = readFileSync(path.join(dir, fil), 'utf8');
    const perTrinn = trinn.map(([navn, { value }]) => [navn, klasser(css, value)] as const);

    it('har en blokk per breakpoint, med riktig prefiks', () => {
        for (const [navn, liste] of perTrinn) {
            expect(liste, `${navn} mangler`).toBeDefined();
            expect(liste!.every((k) => k.startsWith(`${navn}|`)), `${navn} har feil prefiks`).toBe(true);
        }
    });

    it('har de samme klassene på alle breakpoints', () => {
        const navn = perTrinn.map(([, liste]) => liste!.map((k) => k.split('|')[1]).sort());
        for (const liste of navn) expect(liste).toEqual(navn[0]);
    });
});
