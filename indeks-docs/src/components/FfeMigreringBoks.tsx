import { Fragment, type ReactNode } from 'react';
import Link from '@docusaurus/Link';
import { useLocation } from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { Message } from '@sb1/indeks-react';
import type { MigreringsRad } from '@site/src/data/migrering';
import { migreringForSide, type FfeForSide } from '@site/src/data/migreringForSide';
import { usePreferences } from '@site/src/preferences/PreferencesContext';
import { OPEN_PREFERENCES_EVENT } from './PreferencesButton';
import styles from './FfeMigreringBoks.module.css';

type Ffe = MigreringsRad['ffe'][number];

function liste(deler: ReactNode[]): ReactNode {
    return deler.map((del, i) => (
        <Fragment key={i}>
            {i > 0 && (i === deler.length - 1 ? ' og ' : ', ')}
            {del}
        </Fragment>
    ));
}

const lenke = (ffe: Ffe) => (
    <Link key={ffe.navn} to={ffe.url}>
        <code>{ffe.navn}</code>
    </Link>
);

function FfeNavn({ rad }: { rad: MigreringsRad }) {
    const navn = rad.ffeSkille ? (
        <>
            {lenke(rad.ffe[0])}
            {rad.ffeSkille}
            {lenke(rad.ffe[rad.ffe.length - 1])}
        </>
    ) : (
        liste(rad.ffe.map(lenke))
    );
    return (
        <>
            {navn}
            {rad.ffeTillegg && ` ${rad.ffeTillegg}`}
        </>
    );
}

// Én setning per gruppe: det siden erstatter, og det som fases ut og skal byttes med denne.
function Oppsummering({ rader }: { rader: FfeForSide[] }) {
    const erstatter = rader.filter((r) => !r.fasesUt);
    const fasesUt = rader.filter((r) => r.fasesUt);
    return (
        <p>
            {erstatter.length > 0 && (
                <>
                    Erstatter {liste(erstatter.map((r) => <FfeNavn key={r.rad.ffe[0].navn} rad={r.rad} />))} fra FFE.
                </>
            )}
            {erstatter.length > 0 && fasesUt.length > 0 && ' '}
            {fasesUt.length > 0 && (
                <>
                    {liste(fasesUt.map((r) => <FfeNavn key={r.rad.ffe[0].navn} rad={r.rad} />))} fases ut. Bruk denne i
                    stedet.
                </>
            )}
        </p>
    );
}

/** Infoboks øverst på komponentsider: hvilke FFE-komponenter siden erstatter, og hva som endres. */
export default function FfeMigreringBoks() {
    const { preferences } = usePreferences();
    const { pathname } = useLocation();
    const baseUrl = useBaseUrl('/');
    const migreringsside = useBaseUrl('/docs/kom-i-gang/migrering-komponenter');

    if (!preferences.ffeMigrering) return null;
    const rader = migreringForSide('/' + pathname.slice(baseUrl.length));
    if (!rader.length) return null;

    return (
        <Message status="info" title="Migrering fra FFE" fullWidth announce={false} className={styles.boks}>
            <Oppsummering rader={rader} />
            {rader.some((r) => r.rad.hvaEndres) && (
                <details className={styles.detaljer}>
                    <summary>Hva endres</summary>
                    <ul>
                        {rader
                            .filter((r) => r.rad.hvaEndres)
                            .map((r) => (
                                <li key={r.rad.ffe[0].navn}>
                                    <FfeNavn rad={r.rad} />: {r.rad.hvaEndres}
                                </li>
                            ))}
                    </ul>
                </details>
            )}
            <p>
                <Link to={migreringsside}>Se hele oversikten over migrering</Link>. Migrerer du ikke fra FFE, kan du{' '}
                <button
                    type="button"
                    className={styles.lenkeknapp}
                    onClick={() => window.dispatchEvent(new CustomEvent(OPEN_PREFERENCES_EVENT))}
                >
                    skru av boksen i innstillingene
                </button>
                .
            </p>
        </Message>
    );
}
