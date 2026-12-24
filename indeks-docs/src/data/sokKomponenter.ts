import { finnKomponent, komponenter, type KomponentOppføring } from './komponenter';
import { migrering, type KomponentRef } from './migrering';

export interface KomponentTreff {
    komponent: KomponentOppføring;
    /** Ordet som traff, når det ikke er navnet. Vises som «treff på …». */
    treffPå?: string;
    /** Hvor ordet kommer fra. Et FFE-navn står ikke på komponentsiden, så det må sies i trefflista. */
    treffKilde?: Exclude<Kilde, 'navn' | 'side'>;
    /** Undersiden migreringsraden lenker til, som Radio chip for RadioSwitch. Gå hit i stedet for komponentsiden. */
    href?: string;
    tittel?: string;
    poeng: number;
}

// `side` er tittelen på en underside, som Radio chip. Den teller som et navn.
type Kilde = 'navn' | 'side' | 'synonym' | 'klasse' | 'ffe';

const normaliser = (s: string) => s.normalize('NFC').toLowerCase().trim();
type Ref = { navn: string; href?: string; tittel?: string };
const somObjekt = (r: KomponentRef): Ref => (typeof r === 'string' ? { navn: r } : r);

interface Felt {
    tekst: string;
    kilde: Kilde;
    href?: string;
    tittel?: string;
}

// FFE-navnene hentes fra migreringsradene og kobles til komponentene raden peker på,
// med undersiden når raden lenker til en.
const ffeFelter = new Map<string, Felt[]>();
for (const rad of migrering) {
    const til = rad.til;
    const mål: Ref[] =
        til.type === 'planlagt'
            ? [{ navn: til.komponent }]
            : til.type === 'fasesUt'
              ? (til.bruk ?? []).map(somObjekt)
              : til.komponenter.map(somObjekt);
    for (const ref of mål) {
        const k = finnKomponent(ref.navn);
        if (!k) continue;
        const eksisterende = ffeFelter.get(k.navn) ?? [];
        const nySide = ref.tittel && !eksisterende.some((f) => f.kilde === 'side' && f.href === ref.href);
        ffeFelter.set(k.navn, [
            ...eksisterende,
            ...(nySide ? [{ tekst: ref.tittel!, kilde: 'side' as const, href: ref.href, tittel: ref.tittel }] : []),
            ...rad.ffe.map((f) => ({ tekst: f.navn, kilde: 'ffe' as const, href: ref.href, tittel: ref.tittel })),
        ]);
    }
}

const felter = new Map(
    komponenter.map((k) => [
        k,
        [
            ...[k.navn, ...(k.reactNavn ?? [])].map((tekst) => ({ tekst, kilde: 'navn' as const })),
            ...k.synonymer.map((tekst) => ({ tekst, kilde: 'synonym' as const })),
            ...(k.klasser ?? []).map((tekst) => ({ tekst, kilde: 'klasse' as const })),
            ...(ffeFelter.get(k.navn) ?? []),
        ] satisfies Felt[],
    ])
);

function poengFor(ord: string, felt: Felt): number {
    const tekst = normaliser(felt.tekst);
    const navn = felt.kilde === 'navn' || felt.kilde === 'side';
    if (tekst === ord) return navn ? 100 : 70;
    if (tekst.startsWith(ord)) return navn ? 80 : 50;
    // Starten på et ord inni frasen: «nedtrekk» treffer «søkbar nedtrekksliste».
    if (tekst.split(/[\s/-]+/).some((del) => del.startsWith(ord))) return 45;
    if (ord.length >= 3 && tekst.includes(ord)) return navn ? 40 : 20;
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
        if (poeng === 0) continue;
        treff.push(
            !felt || felt.kilde === 'navn'
                ? { komponent: k, poeng }
                : felt.kilde === 'side'
                  ? { komponent: k, poeng, href: felt.href, tittel: felt.tittel }
                  : {
                        komponent: k,
                        poeng,
                        treffPå: felt.tekst,
                        treffKilde: felt.kilde,
                        href: felt.href,
                        tittel: felt.tittel,
                    }
        );
    }

    return treff.sort(
        (a, b) =>
            b.poeng - a.poeng ||
            Number(!!a.komponent.status) - Number(!!b.komponent.status) ||
            a.komponent.navn.localeCompare(b.komponent.navn, 'nb')
    );
}
