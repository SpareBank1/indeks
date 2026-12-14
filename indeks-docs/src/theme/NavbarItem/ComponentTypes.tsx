import ComponentTypes from '@theme-original/NavbarItem/ComponentTypes';
import KomponentSok from '@site/src/components/KomponentSok';
import PreferencesButton from '@site/src/components/PreferencesButton';

// Registrerer en custom navbar-item-type slik at docusaurus.config.ts kan
// bruke { type: 'custom-preferences' } og { type: 'custom-search' } i navbar.items.
export default {
    ...ComponentTypes,
    'custom-preferences': PreferencesButton,
    'custom-search': KomponentSok,
};
