import { useLocation } from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { Button, Text } from '@sb1/indeks-react';
import { usePreferences } from '@site/src/preferences/PreferencesContext';
import { OPEN_PREFERENCES_EVENT } from './PreferencesButton';
import styles from './ChoosePreferencesBanner.module.css';

// Vises på komponentoversikten når brukeren ikke har valgt teknologi ennå. Forsiden har
// valget i selve innholdet, og på hver komponentside ble det for mye øverst.
// Åpner preferanse-popoveren via tannhjulet i navbaren (custom event) slik
// at brukeren ser hvor innstillingene ligger for senere bruk.
export default function ChoosePreferencesBanner() {
    const { preferences, hydrated } = usePreferences();
    const { pathname } = useLocation();
    const oversikt = useBaseUrl('/docs/komponenter');

    const påOversikten = pathname.replace(/\/+$/, '') === oversikt;
    // Vent med å rendre til localStorage er lest — ellers flasher banneret
    // for brukere som allerede har onboardet (SSR/første render viser defaults).
    if (!hydrated || !påOversikten || preferences.onboarded) return null;

    return (
        <div className={styles.banner} role="region" aria-label="Velg teknologi">
            <Text as="p" size="sm" className={styles.text}>
                Velg teknologi så tilpasser vi eksemplene til stacken din.
            </Text>
            <Button
                variant="primary"
                size="sm"
                onClick={() => window.dispatchEvent(new CustomEvent(OPEN_PREFERENCES_EVENT))}
            >
                Velg teknologi
            </Button>
        </div>
    );
}
