import { finnKomponent, komponenter, type KomponentOppføring } from './komponenter';
import { migrering, type KomponentRef } from './migrering';

export interface KomponentTreff {
    komponent: KomponentOppføring;
    /** Ordet som traff, når det ikke er navnet. Vises som «treff på …». */
    treffPå?: string;
    poeng: number;
}

const normaliser = (s: string) => s.normalize('NFC').toLowerCase().trim();
const refNavn = (r: KomponentRef) => (typeof r === 'string' ? r : r.navn);

// FFE-navnene hentes fra migreringsradene og kobles til komponentene raden peker på.
const ffeNavn = new Map<string, string[]>();
for (const rad of migrering) {
    const til = rad.til;
    const mål =
        til.type === 'planlagt'
            ? [til.komponent]
            : til.type === 'fasesUt'
              ? (til.bruk ?? [])
              : til.komponenter.map(refNavn);
    for (const navn of mål) {
        const k = finnKomponent(navn);
        if (!k) continue;
        ffeNavn.set(k.navn, [...(ffeNavn.get(k.navn) ?? []), ...rad.ffe.map((f) => f.navn)]);
    }
}

interface Felt {
    tekst: string;
    navn: boolean;
}

const felter = new Map(
    komponenter.map((k) => [
        k,
        [
            ...[k.navn, ...(k.reactNavn ?? [])].map((tekst) => ({ tekst, navn: true })),
            ...[...k.synonymer, ...(k.klasser ?? []), ...(ffeNavn.get(k.navn) ?? [])].map((tekst) => ({
                tekst,
                navn: false,
            })),
        ] satisfies Felt[],
    ]),
);

function poengFor(ord: string, felt: Felt): number {
    const tekst = normaliser(felt.tekst);
    if (tekst === ord) return felt.navn ? 100 : 70;
    if (tekst.startsWith(ord)) return felt.navn ? 80 : 50;
    // Starten på et ord inni frasen: «nedtrekk» treffer «søkbar nedtrekksliste».
    if (tekst.split(/[\s/-]+/).some((del) => del.startsWith(ord))) return 45;
    if (ord.length >= 3 && tekst.includes(ord)) return felt.navn ? 40 : 20;
    return 0;
}

function beste(ord: string, k: KomponentOppføring): { poeng: number; felt?: Felt } {
    let best: { poeng: number; felt?: Felt } = { poeng: 0 };
    for (const felt of felter.get(k)!) {
        const poeng = poengFor(ord, felt);
        if (poeng > best.poeng) best = { poeng, felt };
    }
    return best;
}

/** Komponentene som passer søket, best først. Ferdige foran planlagte når poengene er like. */
export function sokKomponenter(query: string): KomponentTreff[] {
    const q = normaliser(query);
    if (!q) return [];
    const ord = q.split(/\s+/);

    const treff: KomponentTreff[] = [];
    for (const k of komponenter) {
        let { poeng, felt } = beste(q, k);
        if (poeng === 0 && ord.length > 1) {
            const perOrd = ord.map((o) => beste(o, k));
            if (perOrd.every((t) => t.poeng > 0)) {
                poeng = Math.min(...perOrd.map((t) => t.poeng)) * 0.8;
                felt = perOrd[0].felt;
            }
        }
        if (poeng > 0) treff.push({ komponent: k, poeng, treffPå: felt?.navn ? undefined : felt?.tekst });
    }

    return treff.sort(
        (a, b) =>
            b.poeng - a.poeng ||
            Number(!!a.komponent.status) - Number(!!b.komponent.status) ||
            a.komponent.navn.localeCompare(b.komponent.navn, 'nb'),
    );
}
