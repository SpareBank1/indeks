import { describe, expect, it } from 'vitest';
import { finnKomponent, komponenter } from './komponenter';
import { migrering, type KomponentRef } from './migrering';
import { sokKomponenter } from './sokKomponenter';

const første = (q: string) => sokKomponenter(q)[0]?.komponent.navn;
const navnene = (q: string) => sokKomponenter(q).map((t) => t.komponent.navn);

describe('sokKomponenter', () => {
    // Eksemplene fra tilbakemeldingen som startet søket.
    it.each([
        ['autocomplete', 'Combobox'],
        ['typeahead', 'Combobox'],
        ['popup', 'Modal'],
        ['dialog', 'Modal'],
        ['varsel', 'Message'],
        ['alert', 'Message'],
        ['loader', 'Spinner'],
        ['trekkspill', 'Accordion'],
        ['expand', 'Accordion'],
        ['DropdownMenu', 'DropdownMenu'],
        ['dropdown', 'DropdownMenu'],
    ])('«%s» gir %s først', (q, forventet) => {
        expect(første(q)).toBe(forventet);
    });

    it('«nedtrekksliste» gir både Select og Combobox', () => {
        expect(navnene('nedtrekksliste').slice(0, 2).sort()).toEqual(['Combobox', 'Select']);
    });

    it('«nedtrekk» finner Select, Combobox og DropdownMenu', () => {
        expect(navnene('nedtrekk')).toEqual(expect.arrayContaining(['Select', 'Combobox', 'DropdownMenu']));
    });

    it.each([
        ['PrimaryButton', 'Button'],
        ['SearchableDropdown', 'Combobox'],
        ['ActionButton', 'Button'],
        ['GroupCard', 'ListCard'],
        ['BulletList', 'List'],
    ])('FFE-navnet %s gir %s', (q, forventet) => {
        expect(første(q)).toBe(forventet);
    });

    it('treffer på CSS-klasse og React-navn', () => {
        expect(første('ix-button')).toBe('Button');
        expect(første('HStack')).toBe('Stack');
    });

    it('sier hvilket ord som traff', () => {
        expect(sokKomponenter('trekkspill')[0].treffPå).toBe('trekkspill');
        expect(sokKomponenter('Accordion')[0].treffPå).toBeUndefined();
    });

    it('sier hvor ordet kommer fra', () => {
        expect(sokKomponenter('ActionButton')[0]).toMatchObject({ treffPå: 'ActionButton', treffKilde: 'ffe' });
        expect(sokKomponenter('ix-button')[0].treffKilde).toBe('klasse');
        expect(sokKomponenter('trekkspill')[0].treffKilde).toBe('synonym');
        expect(sokKomponenter('Button')[0].treffKilde).toBeUndefined();
    });

    it('går til undersiden migreringsraden lenker til', () => {
        expect(sokKomponenter('RadioSwitch')[0]).toMatchObject({
            href: '/docs/komponenter/chip/radio',
            tittel: 'Radio chip',
        });
        expect(sokKomponenter('ChipRemovable')[0]).toMatchObject({
            href: '/docs/komponenter/chip/removable',
            tittel: 'Removable chip',
        });
        expect(sokKomponenter('RadioGroup')[0]).toMatchObject({ komponent: { navn: 'RadioGroup' } });
        expect(sokKomponenter('RadioGroup')[0].href).toBeUndefined();
    });

    it('finner undersider på tittelen', () => {
        expect(sokKomponenter('radio chip')[0]).toMatchObject({
            href: '/docs/komponenter/chip/radio',
            tittel: 'Radio chip',
        });
        expect(sokKomponenter('radio chip')[0].treffPå).toBeUndefined();
        expect(sokKomponenter('removable chip')[0].tittel).toBe('Removable chip');
        expect(sokKomponenter('chip').map((t) => t.tittel ?? t.komponent.navn)).toEqual(
            expect.arrayContaining(['Chip', 'Checkbox chip', 'Radio chip'])
        );
    });

    it('bryr seg ikke om store bokstaver og mellomrom', () => {
        expect(første('  COMBOBOX ')).toBe('Combobox');
    });

    it('gir ingen treff på tomt søk', () => {
        expect(sokKomponenter('')).toEqual([]);
    });
});

describe('komponentdataene', () => {
    const refNavn = (r: KomponentRef) => (typeof r === 'string' ? r : r.navn);
    // Navn som står i tabellen uten egen side.
    const utenSide = new Set(['Field', 'Modal.Body', 'description', '<strong>', '<em>', '<pre>']);

    it('har unike navn', () => {
        const navn = komponenter.map((k) => k.navn);
        expect(new Set(navn).size).toBe(navn.length);
    });

    it('ferdige komponenter har side, planlagte har ikke', () => {
        for (const k of komponenter) expect(Boolean(k.href), k.navn).toBe(!k.status);
    });

    it('hver komponent i migreringstabellen finnes', () => {
        for (const rad of migrering) {
            const til = rad.til;
            const navn =
                til.type === 'planlagt'
                    ? [til.komponent]
                    : til.type === 'fasesUt'
                      ? (til.bruk ?? [])
                      : til.komponenter.map(refNavn);
            for (const n of navn) {
                if (utenSide.has(n)) continue;
                expect(finnKomponent(n), `${rad.ffe[0].navn} → ${n}`).toBeDefined();
            }
        }
    });

    it('planlagt i tabellen peker på en komponent med status', () => {
        for (const rad of migrering) {
            if (rad.til.type !== 'planlagt') continue;
            expect(finnKomponent(rad.til.komponent)?.status, rad.til.komponent).toBeDefined();
        }
    });
});
