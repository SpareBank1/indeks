import { Accordion, Icon, VStack } from '@sb1/indeks-react';
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ColorScaleControls } from './ColorScaleControls';
import { colorSchemeOptions, contrastOptions, themes } from './themeConfig';

interface SettingsPopoverProps {
    onDensityChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
    onFontSizeChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onThemeChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
    onContrastChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
    onColorSchemeChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
    colorScheme: string;
    contrast: string;
    onNativeChange: (enabled: boolean) => void;
    onResetColors: () => void;
    fontSize: number;
    nativeMode: boolean;
    theme: string;
}

export const SettingsPopover: React.FC<SettingsPopoverProps> = ({
    onDensityChange,
    onFontSizeChange,
    onThemeChange,
    onContrastChange,
    onColorSchemeChange,
    colorScheme,
    contrast,
    onNativeChange,
    onResetColors,
    fontSize,
    nativeMode,
    theme,
}) => {
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const handleClick = (e: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [open]);

    return (
        <div className="settings-popover-wrapper" ref={wrapperRef}>
            <button
                className="settings-trigger"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                aria-label="Innstillinger"
            >
                <Icon name="settings" />
            </button>

            {open && (
                <div className="settings-popover">
                    <VStack gap="md">
                        <label htmlFor="sizeDropdown">
                            Density:
                            <select
                                id="sizeDropdown"
                                className="ix-border-default"
                                defaultValue="default"
                                onChange={onDensityChange}
                            >
                                <option value="compact">Compact</option>
                                <option value="default">Default</option>
                                <option value="comfortable">Comfortable</option>
                            </select>
                        </label>

                        <label htmlFor="fontSizeSlider">
                            Font size:
                            <input
                                id="fontSizeSlider"
                                type="range"
                                min="14"
                                max="32"
                                step="1"
                                value={fontSize}
                                onChange={onFontSizeChange}
                                style={{ width: '80px' }}
                            />
                            <span style={{ minWidth: '36px', fontSize: '14px' }}>{fontSize}px</span>
                        </label>

                        <label htmlFor="theme">
                            Theme:
                            <select
                                id="theme"
                                className="ix-border-default"
                                value={theme}
                                onChange={onThemeChange}
                            >
                                {themes.map((t) => (
                                    <option key={t.value} value={t.value}>
                                        {t.label}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label htmlFor="colorScheme">
                            Fargemodus:
                            <select
                                id="colorScheme"
                                className="ix-border-default"
                                value={colorScheme}
                                onChange={onColorSchemeChange}
                            >
                                {colorSchemeOptions.map((o) => (
                                    <option key={o.value} value={o.value}>
                                        {o.label}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label htmlFor="contrast">
                            Kontrast:
                            <select
                                id="contrast"
                                className="ix-border-default"
                                value={contrast}
                                onChange={onContrastChange}
                            >
                                {contrastOptions.map((o) => (
                                    <option key={o.value} value={o.value}>
                                        {o.label}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label htmlFor="nativeToggle">
                            <input
                                id="nativeToggle"
                                type="checkbox"
                                checked={nativeMode}
                                onChange={(e) => onNativeChange(e.target.checked)}
                            />
                            Native-modus
                        </label>

                        <Accordion>
                            <Accordion.Item>
                                <Accordion.Header>Farger</Accordion.Header>
                                <Accordion.Content>
                                    <VStack gap="sm">
                                        <ColorScaleControls />
                                        <button
                                            type="button"
                                            className="ix-border-default ix-p-2xs"
                                            onClick={onResetColors}
                                        >
                                            Nullstill farger
                                        </button>
                                        <Link to="/internTesting/generer-farger" onClick={() => setOpen(false)}>
                                            Rediger på egen side →
                                        </Link>
                                    </VStack>
                                </Accordion.Content>
                            </Accordion.Item>
                        </Accordion>
                    </VStack>
                </div>
            )}
        </div>
    );
};
