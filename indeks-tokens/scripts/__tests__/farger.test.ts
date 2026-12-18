import { describe, expect, it } from 'vitest';
import { sb1 } from '../../themes/sb1';
import type { OriginColor } from '../../themes/types';
import { byggSkala, byggTema, getOriginChroma, primitivVariabel } from '../farger';

describe('fargeformater', () => {
    it.each(['#0078D8', 'rgb(0 120 216)', 'hsl(207 100% 42%)'])('godtar %s', (farge) => {
        expect(byggSkala('brand', farge as OriginColor)[500]).toMatch(/^#[0-9a-f]{3,6}$/);
    });

    it.each(['lab(50% 40 -20)', 'lch(50% 40 280)', 'hwb(207 0% 15%)', 'color(display-p3 1 0 0)', 'blå'])(
        'avviser %s med en melding som sier hva som virker',
        (farge) => {
            const melding = /har et format vi ikke støtter\. Bruk hex, rgb\(\) eller hsl\(\)/;
            expect(() => byggSkala('brand', farge as OriginColor)).toThrow(melding);
            expect(() => getOriginChroma(farge as OriginColor)).toThrow(melding);
        }
    );
});

describe('skalaer', () => {
    it('gray-0 er alltid hvit, de andre skalaene er det ikke', () => {
        expect(byggSkala('gray', '#000000')[0]).toBe('#FFFFFF');
        expect(byggSkala('brand', '#000000')[0]).not.toBe('#FFFFFF');
    });

    it('et tema uten gray gir en feil som sier hva som mangler', () => {
        const uten = { ...sb1.colors, gray: undefined } as unknown as typeof sb1.colors;
        expect(() => byggTema({ ...sb1, colors: uten })).toThrow('mangler skalaen gray');
    });

    it('primitivene har samme navn overalt', () => {
        expect(primitivVariabel('brand-himmel.200')).toBe('--ii-primitive-brand-himmel-200');
    });
});

describe('fasit for skalaene', () => {
    // Fanger en endring i fargealgoritmen. Endres verdiene med vilje, oppdateres fasiten.
    const tema = byggTema({
        name: 'testkunde',
        colors: { brand: '#0078D8', success: '#00885B', info: '#467CA4', danger: '#C94E4F', warning: '#AF6500', gray: '#6D7888', neutral: '#AC7944' },
    } as never);
    const fasit = {
        600: { brand: '#0058a6', success: '#006a45', info: '#315d7d', danger: '#943234', warning: '#834800', gray: '#505966', neutral: '#774f23' },
        200: { brand: '#d3e9ff', success: '#d6ede0', info: '#dbe9f4', danger: '#ffddda', warning: '#f7e2d1', gray: '#e4e7eb', neutral: '#f2e4d7' },
    };

    it.each([600, 200] as const)('trinn %i', (steg) => {
        const faktisk = Object.fromEntries(Object.entries(tema.skalaer).map(([navn, skala]) => [navn, skala![steg]]));
        expect(faktisk).toEqual(fasit[steg]);
    });

    it('bygger valgfrie skalaer bare når temaet har dem', () => {
        expect(tema.skalaer['brand-himmel']).toBeUndefined();
        const med = byggTema({ ...sb1, colors: { ...sb1.colors, 'brand-himmel': '#6C97A8' } });
        expect(med.skalaer['brand-himmel']).toEqual(byggSkala('brand-himmel', '#6C97A8'));
    });
});
