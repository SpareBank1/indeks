import { useId } from 'react';
import { usePreferences } from '@site/src/preferences/PreferencesContext';
import type { Sesongmengde } from '@site/src/preferences/storage';
import styles from './Pyntslider.module.css';

const TRINN = ['Av', 'Litt', 'Passe', 'Masse'];
const MENGDER: Sesongmengde[] = ['litt', 'passe', 'masse'];

type Props = {
    label: string;
    describedBy?: string;
    className?: string;
};

// «Av» er den samme preferansen som før, så mengden huskes når pynten slås på igjen.
export default function Pyntslider({ label, describedBy, className }: Props) {
    const { preferences, setPreferences } = usePreferences();
    const id = useId();
    const verdi = preferences.sesongtema ? MENGDER.indexOf(preferences.sesongmengde) + 1 : 0;

    const velg = (trinn: number) =>
        setPreferences(trinn === 0 ? { sesongtema: false } : { sesongtema: true, sesongmengde: MENGDER[trinn - 1] });

    return (
        <div className={`${styles.slider} ${className ?? ''}`}>
            <label htmlFor={id} className={styles.label}>
                {label}
            </label>
            <div className={styles.spor}>
                <input
                    id={id}
                    type="range"
                    min={0}
                    max={TRINN.length - 1}
                    step={1}
                    value={verdi}
                    aria-valuetext={TRINN[verdi]}
                    aria-describedby={describedBy}
                    onChange={(e) => velg(Number(e.target.value))}
                />
                <div className={styles.trinn} aria-hidden="true">
                    {TRINN.map((navn, i) => (
                        <span key={navn} data-valgt={i === verdi || undefined}>
                            {navn}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}
