import { useEffect, useState } from 'react';
import Julelys from './Julelys';
import Snø from './Snø';
import type { Sesongmengde } from '@site/src/preferences/storage';

export default function Jul({ mengde }: { mengde: Sesongmengde }) {
    const [redusertBevegelse, setRedusertBevegelse] = useState(true);

    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const oppdater = () => setRedusertBevegelse(media.matches);
        oppdater();
        media.addEventListener('change', oppdater);
        return () => media.removeEventListener('change', oppdater);
    }, []);

    return (
        <>
            <Julelys mengde={mengde} />
            {!redusertBevegelse && <Snø mengde={mengde} />}
        </>
    );
}
