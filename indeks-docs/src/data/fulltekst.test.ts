import { describe, expect, it } from 'vitest';
import { lagIndeks, sokFulltekst, uthev, type Seksjon } from './fulltekst';

const s = (side: string, overskrift: string, tekst: string, url = `/docs/${side.toLowerCase()}`): Seksjon => ({
    side,
    url,
    overskrift,
    anker: overskrift.toLowerCase(),
    tekst,
});

const indeks = lagIndeks([
    s('Button', '', 'Button lar brukeren utføre en handling.'),
    s('Button', 'Laster', 'Bruk loading når handlingen tar tid.'),
    s('Spinner', '', 'Vis at noe laster. Brukes i Button.'),
    s('Tabs', 'Tastatur', 'Piltastene flytter mellom fanene.'),
    s('Mønstre', 'Skjema', 'Trykknapp og knappen nederst.'),
    s('ADR-DS-001', 'Bakgrunn', 'Fanene ble valgt fordi de er kjent.', '/docs/adr/adr-ds-001'),
    s('Tabs', 'Bruk', 'Fanene deler innholdet.'),
]);

const treff = (q: string) => sokFulltekst(indeks, q, 10).map((t) => `${t.side}/${t.overskrift}`);

describe('sokFulltekst', () => {
    it('rangerer sidetittel over overskrift over tekst', () => {
        expect(treff('button')).toEqual(['Button/', 'Spinner/']);
        expect(treff('laster')).toEqual(['Button/Laster', 'Spinner/']);
    });

    it('krever at alle ordene finnes', () => {
        expect(treff('handlingen tid')).toEqual(['Button/Laster']);
        expect(treff('handlingen fanene')).toEqual([]);
    });

    it('matcher starten av ord, ikke midt i', () => {
        expect(treff('knapp')).toEqual(['Mønstre/Skjema']);
        expect(treff('napp')).toEqual([]);
        expect(treff('pil')).toEqual(['Tabs/Tastatur']);
    });

    it('finner seksjonen når et av ordene bare står i sidetittelen', () => {
        expect(treff('tabs piltastene')).toEqual(['Tabs/Tastatur']);
        expect(treff('tabs')).toEqual([]);
    });

    it('setter ADR-ene sist ved likt poeng', () => {
        expect(treff('fanene')).toEqual(['Tabs/Tastatur', 'Tabs/Bruk', 'ADR-DS-001/Bakgrunn']);
    });

    it('hopper over innledningen på sider som alt er komponenttreff', () => {
        expect(sokFulltekst(indeks, 'button', 10, new Set(['/docs/button'])).map((t) => t.side)).toEqual(['Spinner']);
    });

    it('lager utdrag rundt treffet', () => {
        const lang = lagIndeks([s('Lang', 'Del', `${'ord '.repeat(60)}midt ${'ord '.repeat(60)}`)]);
        const [t] = sokFulltekst(lang, 'midt', 1);
        expect(t.utdrag).toMatch(/^… .*midt.* …$/);
        expect(t.utdrag.length).toBeLessThan(160);
    });
});

describe('uthev', () => {
    it('uthever søkeordene uten å endre teksten', () => {
        const deler = uthev('Bruk Button, ikke knapp', 'button knapp');
        expect(deler.filter((d) => d.uthevet).map((d) => d.tekst)).toEqual(['Button', 'knapp']);
        expect(deler.map((d) => d.tekst).join('')).toBe('Bruk Button, ikke knapp');
    });
});
