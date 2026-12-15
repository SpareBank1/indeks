import { useSyncExternalStore, type RefObject } from 'react';
import { resolveLocale, type Locale } from './locale.js';

// `lang` endrer seg sjelden mens siden er åpen, men en seksjon kan få ny `lang`.
function subscribe(onChange: () => void): () => void {
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'], subtree: true });
    return () => observer.disconnect();
}

/**
 * Språket komponenten står i. Med `ref` er det nærmeste `lang` fra elementet,
 * ellers `<html lang>`. Første render, og render på serveren, bruker `<html lang>`
 * eller bokmål; når elementet finnes, rendres komponenten på nytt hvis seksjonen
 * har et annet språk.
 */
export function useLocale(ref?: RefObject<Element | null>): Locale {
    return useSyncExternalStore(
        subscribe,
        () => resolveLocale(ref?.current ?? null),
        () => 'nb',
    );
}
