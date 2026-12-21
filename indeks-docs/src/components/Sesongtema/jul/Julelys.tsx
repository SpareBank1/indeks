import { useEffect, useState } from 'react';
import type { Sesongmengde } from '@site/src/preferences/storage';
import styles from './Jul.module.css';

const FARGER = ['#e3262f', '#f6c324', '#2f9e44'];
const BUE = 180; // bredde på hver bue i px
// Passe er slik lysene var før mengden kunne velges.
const PÆRER_PER_BUE: Record<Sesongmengde, number> = { litt: 2, passe: 4, masse: 6 };
const SIG = 18; // hvor dypt ledningen henger
const LØS = 5; // pæra som har løsnet og må skrus inn
const PÆRE = 'M 0 30 C -9 22, -8 10, -4 7 L 4 7 C 8 10, 9 22, 0 30 Z';

export default function Julelys({ mengde }: { mengde: Sesongmengde }) {
    const [bredde, setBredde] = useState(0);
    const [topp, setTopp] = useState(0);
    const [skrudd, setSkrudd] = useState<'løs' | 'skrur' | 'inne'>('løs');

    // Kanten flytter seg når man scroller, når announcement-baren lukkes og
    // når Docusaurus bytter ut navbaren ved navigering. Måles hver frame, så
    // ingen av dem kan gå glipp; React oppdateres bare når verdien endres.
    useEffect(() => {
        let ramme = 0;
        const mål = () => {
            setBredde(window.innerWidth);
            setTopp(Math.max(0, document.querySelector('.navbar')?.getBoundingClientRect().bottom ?? 0));
            ramme = requestAnimationFrame(mål);
        };
        mål();
        return () => cancelAnimationFrame(ramme);
    }, []);

    if (!bredde) return null;

    const perBue = PÆRER_PER_BUE[mengde];
    const buer = Math.ceil(bredde / BUE);
    const ledning: string[] = ['M 0 2'];
    const pærer: { x: number; y: number; vinkel: number; farge: string; i: number }[] = [];

    for (let b = 0; b < buer; b++) {
        const x0 = b * BUE;
        ledning.push(`Q ${x0 + BUE / 2} ${2 + SIG * 2} ${x0 + BUE} 2`);
        for (let p = 1; p <= perBue; p++) {
            const t = p / (perBue + 1);
            // Punkt og stigning på den kvadratiske kurven.
            const y = 2 + 2 * t * (1 - t) * SIG * 2;
            const dy = (1 - 2 * t) * SIG * 4;
            const vinkel = (Math.atan2(dy, BUE) * 180) / Math.PI;
            const i = b * perBue + p - 1;
            pærer.push({ x: x0 + t * BUE, y, vinkel, farge: FARGER[i % FARGER.length], i });
        }
    }

    const løs = pærer[LØS];

    return (
        <div className={styles.lys} style={{ top: topp }} data-mengde={mengde}>
            <svg width={bredde} height={SIG + 40} aria-hidden="true" focusable="false">
                <path d={ledning.join(' ')} fill="none" stroke="#1f3b2a" strokeWidth="2" />
                {pærer.map(({ x, y, vinkel, farge, i }) => (
                    <g key={i} transform={`translate(${x} ${y}) rotate(${vinkel})`}>
                        <rect x="-3.5" y="0" width="7" height="8" rx="1.5" fill="#2d3a2f" />
                        {(i !== LØS || skrudd === 'inne') && (
                            <path
                                className={styles.pære}
                                style={{ color: farge, animationDelay: `${(i * 0.37) % 2.4}s` }}
                                d={PÆRE}
                                fill="currentColor"
                            />
                        )}
                    </g>
                ))}
            </svg>
            {løs && skrudd !== 'inne' && (
                <button
                    type="button"
                    className={styles.løsPære}
                    style={{ left: løs.x, top: løs.y, rotate: `${løs.vinkel}deg` }}
                    aria-label="Skru inn lyspæra"
                    data-skrur={skrudd === 'skrur' || undefined}
                    disabled={skrudd === 'skrur'}
                    onClick={() => setSkrudd('skrur')}
                    onAnimationEnd={() => setSkrudd('inne')}
                >
                    <svg viewBox="-12 0 24 34" aria-hidden="true" focusable="false">
                        <path d={PÆRE} />
                    </svg>
                </button>
            )}
        </div>
    );
}
