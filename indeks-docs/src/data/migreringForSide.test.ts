import { describe, expect, it } from 'vitest';
import { migreringForSide } from './migreringForSide';

const ffeNavn = (sti: string) => migreringForSide(sti).flatMap((r) => r.rad.ffe.map((f) => f.navn));

describe('migreringForSide', () => {
    it('finner FFE-komponentene en side erstatter', () => {
        expect(ffeNavn('/docs/komponenter/button')).toEqual(
            expect.arrayContaining(['PrimaryButton', 'SecondaryButton', 'TertiaryButton']),
        );
    });

    it('bruker undersiden migreringsraden lenker til', () => {
        expect(ffeNavn('/docs/komponenter/chip/radio')).toContain('RadioSwitch');
        expect(ffeNavn('/docs/komponenter/skjema/radio-group')).not.toContain('RadioSwitch');
    });

    it('sier fra når FFE-komponenten fases ut', () => {
        const rad = migreringForSide('/docs/komponenter/button').find((r) => r.fasesUt);
        expect(rad).toBeDefined();
    });

    it('tåler skråstrek på slutten', () => {
        expect(migreringForSide('/docs/komponenter/button/')).toEqual(migreringForSide('/docs/komponenter/button'));
    });

    it('gir ingenting for sider uten FFE-forgjenger', () => {
        expect(migreringForSide('/docs/kom-i-gang/utvikler')).toEqual([]);
    });
});
