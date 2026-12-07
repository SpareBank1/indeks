import Link from '@docusaurus/Link';
import { Fragment, type ReactNode } from 'react';
import { finnKomponent, komponenter, statusTekst } from '../data/komponenter';
import { migrering, type KomponentRef, type MigreringsRad, type Område } from '../data/migrering';

function liste(deler: ReactNode[], skille: 'og' | 'eller' = 'og'): ReactNode {
    return deler.map((del, i) => (
        <Fragment key={i}>
            {i > 0 && (i === deler.length - 1 ? ` ${skille} ` : ', ')}
            {del}
        </Fragment>
    ));
}

function Ref({ komponent }: { komponent: KomponentRef }) {
    const navn = typeof komponent === 'string' ? komponent : komponent.navn;
    const oppføring = finnKomponent(navn);
    const href = typeof komponent === 'string' ? oppføring?.href : komponent.href;
    const kode = <code>{navn}</code>;
    return (
        <>
            {href ? <Link to={href}>{kode}</Link> : kode}
            {oppføring?.status && (
                <>
                    {' ('}
                    <strong>{statusTekst[oppføring.status]}</strong>)
                </>
            )}
        </>
    );
}

function TilCelle({ til }: Pick<MigreringsRad, 'til'>) {
    switch (til.type) {
        case 'komponent':
            return liste(
                til.komponenter.map((k, i) => <Ref key={i} komponent={k} />),
                til.skille,
            );
        case 'erstattesAv':
            return (
                <>
                    <strong>Erstattes av</strong>{' '}
                    {liste(
                        til.komponenter.map((k, i) => <Ref key={i} komponent={k} />),
                        til.skille,
                    )}
                    {til.merknad}
                </>
            );
        case 'planlagt': {
            const status = finnKomponent(til.komponent)?.status;
            return status ? <strong>{statusTekst[status]}</strong> : <Ref komponent={til.komponent} />;
        }
        case 'fasesUt':
            return <strong>Fases ut</strong>;
    }
}

export function MigreringsTabell({ område }: { område: Område }) {
    return (
        <table>
            <thead>
                <tr>
                    <th>FFE</th>
                    <th>Indeks</th>
                    <th>Hva endres</th>
                </tr>
            </thead>
            <tbody>
                {migrering
                    .filter((rad) => rad.område === område)
                    .map((rad) => (
                        <tr key={rad.ffe[0].navn}>
                            <td>
                                {rad.ffe.map((ffe, i) => (
                                    <Fragment key={ffe.navn}>
                                        {i > 0 && (rad.ffeSkille ?? ', ')}
                                        <Link to={ffe.url}>
                                            <code>{ffe.navn}</code>
                                        </Link>
                                    </Fragment>
                                ))}
                                {rad.ffeTillegg && ` ${rad.ffeTillegg}`}
                            </td>
                            <td>
                                <TilCelle til={rad.til} />
                            </td>
                            <td>{rad.hvaEndres}</td>
                        </tr>
                    ))}
            </tbody>
        </table>
    );
}

/** Komponenter uten FFE-forgjenger. Flere React-navn står i samme lenke, og de kommer sist. */
export function NyIIndeks() {
    const nye = komponenter
        .filter((k) => k.nyIIndeks && k.href)
        .sort((a, b) => (a.reactNavn?.length ?? 1) - (b.reactNavn?.length ?? 1) || a.navn.localeCompare(b.navn, 'nb'));
    return liste(
        nye.map((k) => (
            <Link key={k.navn} to={k.href!}>
                {liste((k.reactNavn ?? [k.navn]).map((n) => <code key={n}>{n}</code>))}
            </Link>
        )),
    );
}
