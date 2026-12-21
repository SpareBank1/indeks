import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useHistory } from '@docusaurus/router';
import { useBaseUrlUtils } from '@docusaurus/useBaseUrl';
// Finnes bare i `internal`. Playground bruker den samme stien, så en oppgradering som flytter den,
// treffer begge.
import { useNavbarMobileSidebar } from '@docusaurus/theme-common/internal';
import { statusTekst } from '@site/src/data/komponenter';
import { sokKomponenter, type KomponentTreff } from '@site/src/data/sokKomponenter';
import { lagIndeks, sokFulltekst, uthev, type Indeks, type Seksjon, type TekstTreff } from '@site/src/data/fulltekst';
import styles from './styles.module.css';

const MAKS_KOMPONENTER = 8;
const MAKS_KOMPONENTER_BLANDET = 5;
const MAKS_TEKST = 8;
const MIGRERING = '/docs/kom-i-gang/migrering-komponenter';
const KOMPONENTMODUS = '>';

type Treff = { type: 'komponent'; treff: KomponentTreff } | { type: 'tekst'; treff: TekstTreff };

// Indeksen lages etter bygget, så i `dev` finnes den ikke, og da blir det `null`.
let indeksLastes: Promise<Indeks | null> | undefined;
function lastIndeks(url: string): Promise<Indeks | null> {
    indeksLastes ??= fetch(url)
        .then((res) => (res.ok ? (res.json() as Promise<Seksjon[]>) : null))
        .then((seksjoner) => (seksjoner ? lagIndeks(seksjoner) : null))
        .catch(() => null);
    return indeksLastes;
}

// `/` gir fokus i feltet, men ikke når brukeren skriver et annet sted.
function skriverIFelt(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

// Et FFE-navn står ikke på komponentsiden, så lista sier hvorfor komponenten traff.
function hvorfor({ treffPå, treffKilde }: KomponentTreff): string | undefined {
    if (!treffPå) return undefined;
    if (treffKilde === 'ffe') return `Erstatter ${treffPå} fra FFE`;
    if (treffKilde === 'klasse') return `Klassen ${treffPå}`;
    return `Treff på ${treffPå}`;
}

function undertekst(t: KomponentTreff): string | undefined {
    const kommer = t.komponent.status && `Kommer: ${statusTekst[t.komponent.status]}`;
    return [kommer, hvorfor(t)].filter(Boolean).join(' · ') || undefined;
}

function Uthevet({ tekst, query }: { tekst: string; query: string }) {
    return <>{uthev(tekst, query).map((d, i) => (d.uthevet ? <mark key={i}>{d.tekst}</mark> : d.tekst))}</>;
}

const antallKomponenter = (n: number) => `${n} ${n === 1 ? 'komponent' : 'komponenter'}`;

/**
 * Søkefelt i headeren. Uten prefiks finner det komponenter og tekst på sidene, med `>` først bare
 * komponenter. Docusaurus rendrer det to ganger: i navbaren og, med `mobile`, i mobilmenyen.
 */
export default function KomponentSok({ mobile = false }: { mobile?: boolean }) {
    const id = useId();
    const listeId = `${id}-liste`;
    const inputRef = useRef<HTMLInputElement>(null);
    const listeRef = useRef<HTMLDivElement>(null);
    const history = useHistory();
    const { withBaseUrl } = useBaseUrlUtils();
    const mobilmeny = useNavbarMobileSidebar();

    const [query, setQuery] = useState('');
    const [åpen, setÅpen] = useState(false);
    const [aktiv, setAktiv] = useState(0);
    const [indeks, setIndeks] = useState<Indeks | null | undefined>(undefined);
    const [mac, setMac] = useState(false);

    const komponentmodus = query.startsWith(KOMPONENTMODUS);
    const søk = (komponentmodus ? query.slice(KOMPONENTMODUS.length) : query).trim();

    const komponenter = useMemo(
        () => sokKomponenter(søk).slice(0, komponentmodus ? MAKS_KOMPONENTER : MAKS_KOMPONENTER_BLANDET),
        [søk, komponentmodus]
    );
    const tekst = useMemo(() => {
        if (komponentmodus || !indeks) return [];
        // Innledningen på en komponentside sier det samme som komponenttreffet.
        const sider = new Set(komponenter.map((t) => t.href ?? t.komponent.href).filter((h) => h !== undefined));
        return sokFulltekst(indeks, søk, MAKS_TEKST, sider);
    }, [søk, komponentmodus, indeks, komponenter]);
    const treff: Treff[] = [
        ...komponenter.map((t) => ({ type: 'komponent' as const, treff: t })),
        ...tekst.map((t) => ({ type: 'tekst' as const, treff: t })),
    ];
    const visListe = åpen && søk !== '';
    const utenTekstsøk = !komponentmodus && indeks === null;

    useEffect(() => {
        setMac(/Mac|iPhone|iPad/.test(navigator.platform));
    }, []);

    useEffect(() => {
        if (mobile) return;
        const onKey = (e: globalThis.KeyboardEvent) => {
            if (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey) {
                e.preventDefault();
                inputRef.current?.focus();
                inputRef.current?.select();
            } else if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !skriverIFelt(e.target)) {
                e.preventDefault();
                setQuery((q) => (q.startsWith(KOMPONENTMODUS) ? q : KOMPONENTMODUS + q));
                setAktiv(0);
                inputRef.current?.focus();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [mobile]);

    useEffect(() => {
        if (!visListe) return;
        listeRef.current?.querySelector('[data-active]')?.scrollIntoView({ block: 'nearest' });
    }, [aktiv, visListe]);

    const hentIndeks = () => {
        if (indeks === undefined) void lastIndeks(withBaseUrl('/sokeindeks.json')).then(setIndeks);
    };

    const gåTil = (t: Treff) => {
        const sti =
            t.type === 'komponent'
                ? (t.treff.href ?? t.treff.komponent.href ?? MIGRERING)
                : t.treff.url + (t.treff.anker ? `#${t.treff.anker}` : '');
        history.push(withBaseUrl(sti));
        setQuery('');
        setÅpen(false);
        inputRef.current?.blur();
        if (mobile && mobilmeny.shown) mobilmeny.toggle();
    };

    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            if (!treff.length) return;
            e.preventDefault();
            // Lukket lista åpnes med markeringen der den var, ellers hopper første trykk over treff 1.
            if (!visListe) {
                setÅpen(true);
                return;
            }
            const steg = e.key === 'ArrowDown' ? 1 : -1;
            setAktiv((a) => (a + steg + treff.length) % treff.length);
        } else if (e.key === 'Enter' && visListe && treff[aktiv]) {
            e.preventDefault();
            gåTil(treff[aktiv]);
        } else if (e.key === 'Escape') {
            if (visListe) {
                // type="search" tømmes ellers av nettleseren på første Esc.
                e.preventDefault();
                setÅpen(false);
            } else setQuery('');
        }
    };

    const status = (() => {
        if (komponentmodus) {
            if (!søk) return 'Søker bare i komponenter';
            return `Bare komponenter. ${komponenter.length ? antallKomponenter(komponenter.length) : 'Ingen treff'}`;
        }
        if (!søk) return '';
        if (!treff.length) return 'Ingen treff';
        const deler = [
            komponenter.length && antallKomponenter(komponenter.length),
            tekst.length && `${tekst.length} treff i teksten`,
        ];
        return deler.filter(Boolean).join(' og ');
    })();

    const option = (t: Treff, i: number) => (
        // oxlint-disable-next-line jsx-a11y/interactive-supports-focus -- fokus blir i søkefeltet, aria-activedescendant peker hit
        <div
            key={t.type === 'komponent' ? t.treff.komponent.navn + (t.treff.href ?? '') : t.treff.url + t.treff.anker}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === aktiv}
            className={styles.valg}
            data-active={i === aktiv ? '' : undefined}
            // mousedown i stedet for click: blur på feltet ville lukket lista først.
            onMouseDown={(e) => {
                e.preventDefault();
                gåTil(t);
            }}
            onMouseMove={() => setAktiv(i)}
        >
            {t.type === 'komponent' ? (
                <>
                    <span className={styles.navn}>{t.treff.tittel ?? t.treff.komponent.navn}</span>
                    {undertekst(t.treff) && <span className={styles.undertekst}>{undertekst(t.treff)}</span>}
                </>
            ) : (
                <>
                    <span className={styles.navn}>
                        <Uthevet tekst={t.treff.side} query={søk} />
                        {t.treff.overskrift && (
                            <>
                                {' › '}
                                <Uthevet tekst={t.treff.overskrift} query={søk} />
                            </>
                        )}
                    </span>
                    {t.treff.utdrag && (
                        <span className={styles.undertekst}>
                            <Uthevet tekst={t.treff.utdrag} query={søk} />
                        </span>
                    )}
                </>
            )}
        </div>
    );

    return (
        <div className={mobile ? `${styles.sok} ${styles.mobil}` : styles.sok}>
            <div className="ix-text-field">
                <input
                    ref={inputRef}
                    type="search"
                    role="combobox"
                    aria-label="Søk i dokumentasjonen"
                    aria-autocomplete="list"
                    aria-expanded={visListe && treff.length > 0}
                    aria-controls={listeId}
                    aria-activedescendant={visListe && treff[aktiv] ? `${id}-${aktiv}` : undefined}
                    placeholder="Søk i dokumentasjonen"
                    autoComplete="off"
                    spellCheck={false}
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setAktiv(0);
                        setÅpen(true);
                    }}
                    onFocus={() => {
                        setÅpen(true);
                        hentIndeks();
                    }}
                    onBlur={() => setÅpen(false)}
                    onKeyDown={onKeyDown}
                />
            </div>
            {komponentmodus ? (
                <span className={styles.modus} aria-hidden="true">
                    Bare komponenter
                </span>
            ) : (
                <kbd className={styles.hint} aria-hidden="true">
                    {mac ? '⌘ K' : 'Ctrl K'}
                </kbd>
            )}
            <div ref={listeRef} className={styles.liste} hidden={!visListe}>
                <div id={listeId} role="listbox" aria-label="Søkeresultater" hidden={!treff.length}>
                    {komponenter.length > 0 && (
                        <div role="group" aria-labelledby={`${id}-komponenter`}>
                            <div id={`${id}-komponenter`} role="presentation" className={styles.gruppe}>
                                Komponenter
                            </div>
                            {treff.slice(0, komponenter.length).map((t, i) => option(t, i))}
                        </div>
                    )}
                    {tekst.length > 0 && (
                        <div role="group" aria-labelledby={`${id}-tekst`}>
                            <div id={`${id}-tekst`} role="presentation" className={styles.gruppe}>
                                På sidene
                            </div>
                            {treff.slice(komponenter.length).map((t, i) => option(t, komponenter.length + i))}
                        </div>
                    )}
                </div>
                {!treff.length && <div className={styles.ingen}>Ingen treff</div>}
                {utenTekstsøk && <div className={styles.merknad}>Søk i teksten virker bare i bygget.</div>}
            </div>
            <div role="status" className={styles.skjult}>
                {åpen ? status : ''}
            </div>
        </div>
    );
}
