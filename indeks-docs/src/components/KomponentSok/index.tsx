import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useHistory } from '@docusaurus/router';
import { useBaseUrlUtils } from '@docusaurus/useBaseUrl';
// Finnes bare i `internal`. Playground bruker den samme stien, så en oppgradering som flytter den,
// treffer begge.
import { useNavbarMobileSidebar } from '@docusaurus/theme-common/internal';
import { statusTekst } from '@site/src/data/komponenter';
import { sokKomponenter, type KomponentTreff } from '@site/src/data/sokKomponenter';
import styles from './styles.module.css';

const MAKS_TREFF = 8;
const MIGRERING = '/docs/kom-i-gang/migrering-komponenter';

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

/**
 * Søkefelt i headeren som finner komponenter på navn, synonymer, FFE-navn og klasser.
 * Docusaurus rendrer det to ganger: i navbaren og, med `mobile`, i mobilmenyen.
 */
export default function KomponentSok({ mobile = false }: { mobile?: boolean }) {
    const id = useId();
    const listeId = `${id}-liste`;
    const inputRef = useRef<HTMLInputElement>(null);
    const history = useHistory();
    const { withBaseUrl } = useBaseUrlUtils();
    const mobilmeny = useNavbarMobileSidebar();

    const [query, setQuery] = useState('');
    const [åpen, setÅpen] = useState(false);
    const [aktiv, setAktiv] = useState(0);

    const treff = useMemo(() => sokKomponenter(query).slice(0, MAKS_TREFF), [query]);
    const visListe = åpen && query.trim() !== '';

    useEffect(() => {
        if (mobile) return;
        const onKey = (e: globalThis.KeyboardEvent) => {
            if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || skriverIFelt(e.target)) return;
            e.preventDefault();
            inputRef.current?.focus();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [mobile]);

    const gåTil = (t: KomponentTreff) => {
        history.push(withBaseUrl(t.href ?? t.komponent.href ?? MIGRERING));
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

    const status = !query.trim() ? '' : treff.length ? `${treff.length} treff` : 'Ingen komponenter passer søket';

    return (
        <div className={mobile ? `${styles.sok} ${styles.mobil}` : styles.sok}>
            <div className="ix-text-field">
                <input
                    ref={inputRef}
                    type="search"
                    role="combobox"
                    aria-label="Søk etter komponent"
                    aria-autocomplete="list"
                    aria-expanded={visListe && treff.length > 0}
                    aria-controls={listeId}
                    aria-activedescendant={visListe && treff[aktiv] ? `${id}-${aktiv}` : undefined}
                    placeholder="Søk etter komponent"
                    autoComplete="off"
                    spellCheck={false}
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setAktiv(0);
                        setÅpen(true);
                    }}
                    onFocus={() => setÅpen(true)}
                    onBlur={() => setÅpen(false)}
                    onKeyDown={onKeyDown}
                />
            </div>
            <kbd className={styles.hint} aria-hidden="true">
                /
            </kbd>
            <ul id={listeId} role="listbox" aria-label="Komponenter" className={styles.liste} hidden={!visListe || !treff.length}>
                {treff.map((t, i) => (
                    <li
                        key={t.komponent.navn + (t.href ?? '')}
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
                        <span className={styles.navn}>{t.tittel ?? t.komponent.navn}</span>
                        {undertekst(t) && <span className={styles.undertekst}>{undertekst(t)}</span>}
                    </li>
                ))}
            </ul>
            {visListe && !treff.length && <div className={styles.ingen}>Ingen komponenter passer søket</div>}
            <div role="status" className={styles.skjult}>
                {åpen ? status : ''}
            </div>
        </div>
    );
}
