// Fulltekstsøk i docs. Indeksen lages etter bygget av `scripts/lag-sokeindeks.ts` og hentes i
// nettleseren første gang søkefeltet får fokus.
import type { Seksjon } from '@site/scripts/delOpp';

export type { Seksjon };

export type TekstTreff = Seksjon & { utdrag: string };

export type Del = { tekst: string; uthevet: boolean };

const BOKSTAV = /[\p{L}\p{N}]/u;

// Ordet må stå først i et ord i teksten, så «knapp» finner «knappen», men ikke «trykknapp».
function finn(tekst: string, ord: string, fra = 0): number {
    for (let i = tekst.indexOf(ord, fra); i !== -1; i = tekst.indexOf(ord, i + 1)) {
        if (i === 0 || !BOKSTAV.test(tekst[i - 1])) return i;
    }
    return -1;
}

export function ordI(query: string): string[] {
    return query.toLowerCase().split(/\s+/).filter(Boolean);
}

type Indeksert = Seksjon & { sideL: string; overskriftL: string; tekstL: string };

export type Indeks = Indeksert[];

export function lagIndeks(seksjoner: Seksjon[]): Indeks {
    return seksjoner.map((s) => ({
        ...s,
        sideL: s.side.toLowerCase(),
        overskriftL: s.overskrift.toLowerCase(),
        tekstL: s.tekst.toLowerCase(),
    }));
}

const UTDRAG = 140;

function utdrag(s: Indeksert, ord: string[]): string {
    const treff = ord.map((o) => finn(s.tekstL, o)).filter((i) => i >= 0);
    const start = treff.length ? Math.max(0, Math.min(...treff) - 40) : 0;
    // Klipp ved mellomrom, så utdraget ikke starter eller slutter midt i et ord.
    const fra = start === 0 ? 0 : s.tekst.indexOf(' ', start) + 1;
    const slutt = s.tekst.lastIndexOf(' ', fra + UTDRAG);
    const til = fra + UTDRAG >= s.tekst.length || slutt <= fra ? s.tekst.length : slutt;
    return (fra > 0 ? '… ' : '') + s.tekst.slice(fra, til) + (til < s.tekst.length ? ' …' : '');
}

const MAKS_PER_SIDE = 3;

/**
 * Alle ordene må finnes i seksjonen eller sidetittelen. Sidetittelen gir bare poeng i innledningen,
 * ellers fyller én side hele lista. Tittel rangeres over overskrift, og overskrift over tekst.
 * `utenInnledning` er sider som alt står i lista som komponent.
 */
export function sokFulltekst(
    indeks: Indeks,
    query: string,
    maks: number,
    utenInnledning: ReadonlySet<string> = new Set()
): TekstTreff[] {
    const ord = ordI(query);
    if (!ord.length) return [];

    const poengsatt: { s: Indeksert; poeng: number }[] = [];
    for (const s of indeks) {
        if (!s.anker && utenInnledning.has(s.url)) continue;
        let poeng = 0;
        for (const o of ord) {
            if (!s.overskrift && finn(s.sideL, o) >= 0) poeng += 100;
            else if (finn(s.overskriftL, o) >= 0) poeng += 10;
            else if (finn(s.tekstL, o) >= 0) poeng += 1;
            // «tabs tastatur» skal finne tastaturseksjonen på Tabs, selv om «tabs» ikke står i den.
            else if (finn(s.sideL, o) < 0) {
                poeng = 0;
                break;
            }
        }
        if (poeng) poengsatt.push({ s, poeng });
    }
    // Ved likt poeng kommer ADR-ene sist. De fleste leter etter komponenter og retningslinjer.
    const erAdr = (s: Seksjon) => Number(s.url.startsWith('/docs/adr/'));
    poengsatt.sort((a, b) => b.poeng - a.poeng || erAdr(a.s) - erAdr(b.s));

    const perSide = new Map<string, number>();
    const treff: TekstTreff[] = [];
    for (const { s } of poengsatt) {
        const antall = perSide.get(s.url) ?? 0;
        if (antall >= MAKS_PER_SIDE) continue;
        perSide.set(s.url, antall + 1);
        treff.push({
            side: s.side,
            url: s.url,
            overskrift: s.overskrift,
            anker: s.anker,
            tekst: s.tekst,
            utdrag: utdrag(s, ord),
        });
        if (treff.length >= maks) break;
    }
    return treff;
}

/** Deler teksten i biter, med søkeordene uthevet. */
export function uthev(tekst: string, query: string): Del[] {
    const ord = ordI(query);
    const lav = tekst.toLowerCase();
    const deler: Del[] = [];
    let pos = 0;
    while (pos < tekst.length) {
        let neste = -1;
        let lengde = 0;
        for (const o of ord) {
            const i = finn(lav, o, pos);
            if (i >= 0 && (neste === -1 || i < neste)) {
                neste = i;
                lengde = o.length;
            }
        }
        if (neste === -1) break;
        if (neste > pos) deler.push({ tekst: tekst.slice(pos, neste), uthevet: false });
        deler.push({ tekst: tekst.slice(neste, neste + lengde), uthevet: true });
        pos = neste + lengde;
    }
    if (pos < tekst.length) deler.push({ tekst: tekst.slice(pos), uthevet: false });
    return deler;
}
