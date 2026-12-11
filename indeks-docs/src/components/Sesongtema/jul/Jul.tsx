import { useEffect, useState } from 'react';
import Julelys from './Julelys';
import Snø from './Snø';

export default function Jul() {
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
            <Julelys />
            {!redusertBevegelse && <Snø />}
        </>
    );
}
