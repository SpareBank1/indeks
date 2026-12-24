import { useEffect, useState } from 'react';
import { usePreferences } from '@site/src/preferences/PreferencesContext';
import { temaer } from './temaer';
import { velgTema } from './velgTema';
import Pyntslider from './Pyntslider';
import type { Tema } from './typer';
import styles from './Sesongtema.module.css';

// Velges etter mount: datoen og URL-en finnes ikke under SSR.
// Slideren vises hele sesongen, også når pynten er av, så den kan slås på igjen.
export default function Sesongtema() {
    const { preferences, hydrated } = usePreferences();
    const [tema, setTema] = useState<Tema | null>(null);

    useEffect(() => {
        setTema(velgTema(temaer, new Date(), window.location.search));
    }, []);

    const på = hydrated && tema && preferences.sesongtema;

    useEffect(() => {
        if (!på) return;
        document.documentElement.dataset.tema = tema.id;
        return () => {
            delete document.documentElement.dataset.tema;
        };
    }, [på, tema]);

    if (!hydrated || !tema) return null;
    return (
        <>
            {på && <tema.Komponent mengde={preferences.sesongmengde} />}
            <div className={styles.bryter}>
                <Pyntslider label={tema.navn} />
            </div>
        </>
    );
}
