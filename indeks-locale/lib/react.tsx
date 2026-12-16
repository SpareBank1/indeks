import {
    createContext,
    useContext,
    useEffect,
    useLayoutEffect,
    useReducer,
    useSyncExternalStore,
    type ReactNode,
    type RefObject,
} from 'react';
import { langOf, normalizeLocale, type Locale } from './locale.js';

const LocaleContext = createContext<Locale | null>(null);

/**
 * Språket på serveren, der det ikke finnes noen `lang` å lese. Legg den rundt
 * appen når du rendrer på serveren, med samme verdi som du setter på
 * `<html lang>`. Uten serverrendering trengs den ikke.
 */
export function LocaleProvider({ lang, children }: { lang: string; children?: ReactNode }) {
    return <LocaleContext.Provider value={normalizeLocale(lang) ?? 'nb'}>{children}</LocaleContext.Provider>;
}

// Én observer for alle komponentene. `lang` endrer seg sjelden, men en seksjon kan få ny `lang`.
const listeners = new Set<() => void>();
let observer: MutationObserver | null = null;

function subscribe(onChange: () => void): () => void {
    listeners.add(onChange);
    if (!observer) {
        observer = new MutationObserver(() => listeners.forEach((listener) => listener()));
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'], subtree: true });
    }
    return () => {
        listeners.delete(onChange);
        if (listeners.size === 0) {
            observer?.disconnect();
            observer = null;
        }
    };
}

const useIsomorphicLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Språket komponenten står i. Med `ref` er det nærmeste `lang` fra elementet,
 * ellers `<html lang>`. Uten `lang` i dokumentet, og på serveren, brukes
 * `LocaleProvider`, ellers bokmål.
 */
export function useLocale(ref?: RefObject<Element | null>): Locale {
    const fallback = useContext(LocaleContext) ?? 'nb';
    const read = () => normalizeLocale(langOf(ref?.current)) ?? fallback;
    const locale = useSyncExternalStore(subscribe, read, () => fallback);

    // Første render kjenner ikke elementet. Står det i en seksjon med et annet
    // språk, rendres komponenten på nytt før den vises, så teksten ikke blinker.
    const [, rerender] = useReducer((count: number) => count + 1, 0);
    useIsomorphicLayoutEffect(() => {
        if (read() !== locale) rerender();
    });

    return locale;
}
