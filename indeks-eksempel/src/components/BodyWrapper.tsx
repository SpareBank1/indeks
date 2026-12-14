import React, { useEffect } from 'react';
import { ColorOverrideProvider, useColorOverrides } from '../contexts/ColorOverrideContext';
import { SpacingProvider, useSpacing } from '../contexts/SpacingContext';
import Layout from './Layout';
import { SettingsPopover } from './SettingsPopover';
import { type ContrastValue, DEFAULT_THEME, isContrast, isValidTheme, themeStylesheetHref } from './themeConfig';

const THEME_STORAGE_KEY = 'indeks-eksempel-theme';
const THEME_LINK_ID = 'active-theme-stylesheet';

// PROBE (ADR-DS-015): høykontrasttema. «Følg system» gir AAA når brukeren ber om mer kontrast.
const CONTRAST_STORAGE_KEY = 'indeks-eksempel-contrast';

function usePrefersMoreContrast() {
    const query = '(prefers-contrast: more)';
    const [more, setMore] = React.useState(() => window.matchMedia(query).matches);
    useEffect(() => {
        const media = window.matchMedia(query);
        const onChange = () => setMore(media.matches);
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, []);
    return more;
}

const BodyContent: React.FC = () => {
    const { updateSpacing } = useSpacing();
    const { resetColors } = useColorOverrides();
    const [fontSize, setFontSize] = React.useState(16);
    const [nativeMode, setNativeMode] = React.useState(false);
    const [contrast, setContrast] = React.useState<ContrastValue>(() => {
        const stored = localStorage.getItem(CONTRAST_STORAGE_KEY);
        return isContrast(stored) ? stored : 'standard';
    });
    const prefersMore = usePrefersMoreContrast();
    const activeContrast = contrast === 'system' ? (prefersMore ? 'aaa' : 'standard') : contrast;
    const contrastClass = activeContrast === 'standard' ? '' : ` ix-contrast-${activeContrast}`;

    const handleContrastChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const value = isContrast(event.target.value) ? event.target.value : 'standard';
        setContrast(value);
        localStorage.setItem(CONTRAST_STORAGE_KEY, value);
    };

    const [theme, setTheme] = React.useState(() => {
        const stored = localStorage.getItem(THEME_STORAGE_KEY);
        return isValidTheme(stored) ? stored : DEFAULT_THEME;
    });

    useEffect(() => {
        if (nativeMode) {
            document.body.classList.add('ix-native');
        } else {
            document.body.classList.remove('ix-native');
        }
    }, [nativeMode]);

    // Behold valgt theme på tvers av sidebytte og reload: bruk én styrt <link>
    // og persistér valget i localStorage.
    useEffect(() => {
        let link = document.getElementById(THEME_LINK_ID) as HTMLLinkElement | null;
        if (!link) {
            link = document.createElement('link');
            link.id = THEME_LINK_ID;
            link.rel = 'stylesheet';
            document.head.appendChild(link);
        }
        // href bygges fra allowlist-konstanten, ikke fra theme-strengen selv, så
        // ingen untrusted localStorage-tekst kan flyte inn i <link href>.
        link.href = themeStylesheetHref(theme);
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    }, [theme]);

    const handleThemeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const value = event.target.value;
        setTheme(isValidTheme(value) ? value : DEFAULT_THEME);
    };

    const handleDensityChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const bodyDiv = document.getElementsByClassName('ix-body')[0];
        const selectedDensity = event.target.value;
        if (selectedDensity) {
            (bodyDiv as HTMLElement)?.setAttribute('data-density', selectedDensity);
        } else {
            (bodyDiv as HTMLElement)?.removeAttribute('data-density');
        }
        setTimeout(() => {
            updateSpacing();
        }, 50);
    };

    const handleFontSizeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const newFontSize = parseInt(event.target.value);
        setFontSize(newFontSize);
        document.documentElement.style.fontSize = `${newFontSize}px`;
        setTimeout(() => {
            updateSpacing();
        }, 50);
    };

    return (
        <div className={`ix-body ix-scala-system regard-color-scheme-preference${contrastClass}`} data-density="default" style={{ fontSize: '16px' }}>
            <SettingsPopover
                onDensityChange={handleDensityChange}
                onFontSizeChange={handleFontSizeChange}
                onThemeChange={handleThemeChange}
                onContrastChange={handleContrastChange}
                contrast={contrast}
                onNativeChange={setNativeMode}
                onResetColors={resetColors}
                fontSize={fontSize}
                nativeMode={nativeMode}
                theme={theme}
            />
            <Layout />
        </div>
    );
};

const BodyWrapper: React.FC = () => {
    return (
        <SpacingProvider>
            <ColorOverrideProvider>
                <BodyContent />
            </ColorOverrideProvider>
        </SpacingProvider>
    );
};

export default BodyWrapper;
