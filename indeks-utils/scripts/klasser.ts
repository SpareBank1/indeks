// Utility-klassene: én klasse per token med `_property`, og fargeklasser fra de semantiske navnene.

import postcss from 'postcss';
import {
    cssNavn,
    flatTokens,
    semantiskNavn,
    semantiskVariabel,
    topptekst,
    type Semantisk,
    type TokenTrær,
} from '../../indeks-tokens/scripts/tokens';

const klasse = (navn: string, egenskap: string, variabel: string) => `.ix-${navn} {\n\t${egenskap}: var(${variabel});\n}`;

export function tokenKlasser(trær: TokenTrær): string[] {
    return Object.entries(trær).flatMap(([type, tre]) =>
        flatTokens(tre, type)
            .filter((t) => !t.internal && t.egenskap)
            .map((t) => klasse(t.klasse.join('-'), t.egenskap!, cssNavn(t)))
    );
}

// Tilstander (hover, active), komponentfarger og border får ikke egen klasse.
// «-active» med bindestrek, så «interactive» ikke filtreres bort.
const UTEN_KLASSE = ['hover', '-active', 'component', 'border'];

export function fargeklasser(lys: Semantisk): string[] {
    return Object.keys(lys)
        .filter((sti) => !UTEN_KLASSE.some((ord) => semantiskNavn(sti).includes(ord)))
        .map((sti) => {
            const egenskap = sti.includes('foreground') ? 'color' : 'background-color';
            return klasse(semantiskNavn(sti), egenskap, semantiskVariabel(sti));
        });
}

/**
 * Tailwind 4-tema for spacing og fontstørrelse. Skalaene er håndskrevet CSS i denne pakken,
 * så navnene leses rett fra kildefilene i rekkefølgen der. `@theme inline` trengs fordi
 * verdiene endrer seg med `[data-density]` og breakpoint.
 */
type TailwindSkala = { css: string; fil: string; varPrefix: string; navnerom: string; nullstill?: string[] };

export const TAILWINDSKALAER: Omit<TailwindSkala, 'css'>[] = [
    { fil: 'css/spacing.css', varPrefix: '--ix-spacing-', navnerom: 'spacing' },
    // Tailwind parrer `--text-lg` med sin egen linjehøyde, som ellers overstyrer `.ix-body`.
    { fil: 'css/typography.css', varPrefix: '--ix-font-size-', navnerom: 'text', nullstill: ['--line-height'] },
];

function nøkler({ css, fil, varPrefix }: TailwindSkala): string[] {
    const ut = new Set<string>();
    postcss.parse(css).walkDecls((d) => {
        if (d.prop.startsWith(varPrefix) && d.prop.length > varPrefix.length) ut.add(d.prop.slice(varPrefix.length));
    });
    if (!ut.size) throw new Error(`Fant ingen ${varPrefix}*-variabler i ${fil}. Er filen flyttet eller endret?`);
    return [...ut];
}

export function tailwindTema(versjon: string, skalaer: TailwindSkala[]): string {
    const linjer = skalaer.flatMap((s) =>
        nøkler(s).flatMap((k) => [
            `    --${s.navnerom}-${k}: var(${s.varPrefix}${k});`,
            ...(s.nullstill ?? []).map((suffiks) => `    --${s.navnerom}-${k}${suffiks}: initial;`),
        ])
    );
    return `${topptekst(versjon)}@theme inline {\n${linjer.join('\n')}\n}\n`;
}
