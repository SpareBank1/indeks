import { finnKomponent } from './komponenter';
import { migrering, type KomponentRef, type MigreringsRad } from './migrering';

export interface FfeForSide {
    rad: MigreringsRad;
    /** FFE-komponenten fases ut, og denne siden er det du bruker i stedet. */
    fasesUt: boolean;
}

const utenSkråstrek = (sti: string) => sti.replace(/\/+$/, '');

function hrefFor(ref: KomponentRef): string | undefined {
    return typeof ref === 'string' ? finnKomponent(ref)?.href : ref.href;
}

/** Migreringsradene som peker på siden, i samme rekkefølge som i migreringstabellen. */
export function migreringForSide(sti: string): FfeForSide[] {
    const side = utenSkråstrek(sti);
    return migrering.flatMap((rad): FfeForSide[] => {
        const til = rad.til;
        // Uten «eller» er komponentene en kombinasjon («Button og Icon»), og raden hører til den første.
        const hrefs =
            til.type === 'komponent' || til.type === 'erstattesAv'
                ? (til.skille === 'eller' ? til.komponenter : til.komponenter.slice(0, 1)).map(hrefFor)
                : til.type === 'fasesUt'
                  ? (til.bruk ?? []).map(hrefFor)
                  : [];
        return hrefs.some((href) => href && utenSkråstrek(href) === side)
            ? [{ rad, fasesUt: til.type === 'fasesUt' }]
            : [];
    });
}
