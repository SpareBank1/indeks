import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';

export const STORAGE_KEY = 'indeks-docs-preferences';

export type Variant = 'react' | 'html';

export type Sesongmengde = 'litt' | 'passe' | 'masse';
const SESONGMENGDER: Sesongmengde[] = ['litt', 'passe', 'masse'];

export type Preferences = {
    variant: Variant;
    showCodeByDefault: boolean;
    mobilbank: boolean;
    /** Viser «Migrering fra FFE» under tittelen på komponentsidene. */
    ffeMigrering: boolean;
    onboarded: boolean;
    sesongtema: boolean;
    sesongmengde: Sesongmengde;
};

export const defaultPreferences: Preferences = {
    variant: 'react',
    showCodeByDefault: false,
    mobilbank: false,
    ffeMigrering: true,
    onboarded: false,
    sesongtema: true,
    sesongmengde: 'passe',
};

// Ukjente/ugyldige felter faller tilbake til defaults — tåler skjema-utvidelser senere.
function normalize(raw: unknown): Preferences {
    if (!raw || typeof raw !== 'object') return defaultPreferences;
    const obj = raw as Record<string, unknown>;
    return {
        variant: obj.variant === 'html' ? 'html' : 'react',
        showCodeByDefault: typeof obj.showCodeByDefault === 'boolean' ? obj.showCodeByDefault : defaultPreferences.showCodeByDefault,
        mobilbank: typeof obj.mobilbank === 'boolean' ? obj.mobilbank : defaultPreferences.mobilbank,
        ffeMigrering: typeof obj.ffeMigrering === 'boolean' ? obj.ffeMigrering : defaultPreferences.ffeMigrering,
        onboarded: typeof obj.onboarded === 'boolean' ? obj.onboarded : defaultPreferences.onboarded,
        sesongtema: typeof obj.sesongtema === 'boolean' ? obj.sesongtema : defaultPreferences.sesongtema,
        sesongmengde: SESONGMENGDER.includes(obj.sesongmengde as Sesongmengde)
            ? (obj.sesongmengde as Sesongmengde)
            : defaultPreferences.sesongmengde,
    };
}

export function readPreferences(): Preferences {
    if (!ExecutionEnvironment.canUseDOM) return defaultPreferences;
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaultPreferences;
        return normalize(JSON.parse(raw));
    } catch {
        return defaultPreferences;
    }
}

export function writePreferences(prefs: Preferences): void {
    if (!ExecutionEnvironment.canUseDOM) return;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
        // localStorage kan være utilgjengelig (private mode, kvote). Stille fallback.
    }
}
