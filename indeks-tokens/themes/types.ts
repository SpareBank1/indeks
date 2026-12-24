export type OriginColor = `#${string}` | `rgb(${string})` | `rgba(${string})` | `hsl(${string})` | `hsla(${string})`;

/** Skalaene alle temaer må ha. */
export const REQUIRED_SCALE_NAMES = ['brand', 'neutral', 'success', 'danger', 'warning', 'info', 'gray'] as const;
/** Skalaene et tema kan utelate. Ingen semantiske tokens peker på dem. */
export const OPTIONAL_SCALE_NAMES = ['brand-himmel'] as const;
export type RequiredScaleNames = (typeof REQUIRED_SCALE_NAMES)[number];
export type OptionalScaleNames = (typeof OPTIONAL_SCALE_NAMES)[number];
export type OriginScaleNames = RequiredScaleNames | OptionalScaleNames;

export type ThemeableProperties = {
    'font-family'?: {
        normal?: string;
        heading?: string;
        icons?: string;
    };
    'font-weight'?: {
        regular?: number;
        medium?: number;
        button?: number;
    };
    border?: {
        radius?: {
            button?: string;
            checkbox?: string;
            input?: string;
            xs?: string;
            sm?: string;
            md?: string;
            lg?: string;
            xl?: string;
        };
    };
};

export type ThemeColors = Record<RequiredScaleNames, OriginColor> & Partial<Record<OptionalScaleNames, OriginColor>>;
export type ThemeColorScale = Record<(typeof DEFAULT_STEPS)[number], OriginColor>;
export type BuiltThemeColors = Record<RequiredScaleNames, ThemeColorScale> &
    Partial<Record<OptionalScaleNames, ThemeColorScale>>;

export type Theme = {
    name: string;
    figmaName?: string;
    identityColor: OriginColor;
    colors: ThemeColors;
    themeable?: ThemeableProperties;
};

export type BuiltTheme = {
    name: string;
    figmaName?: string;
    identityColor: OriginColor;
    colors: BuiltThemeColors;
    themeable: ThemeableProperties;
};

export const DEFAULT_STEPS = [
    0, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950,
] as const;
