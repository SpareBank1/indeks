// Utility-klassene: én klasse per token med `_property`, og fargeklasser fra de semantiske navnene.

import postcss from 'postcss';
import {
    cssName,
    flattenTokens,
    semanticName,
    semanticVariable,
    header,
    type SemanticColors,
    type TokenTrees,
} from '../../indeks-tokens/scripts/tokens';

const classPath = (name: string, property: string, variable: string) => `.ix-${name} {\n\t${property}: var(${variable});\n}`;

export function tokenClasses(trees: TokenTrees): string[] {
    return Object.entries(trees).flatMap(([type, tree]) =>
        flattenTokens(tree, type)
            .filter((t) => !t.internal && t.property)
            .map((t) => classPath(t.classPath.join('-'), t.property!, cssName(t)))
    );
}

// Tilstander (hover, active), komponentfarger og border får ikke egen klasse.
// «-active» med bindestrek, så «interactive» ikke filtreres bort.
const WITHOUT_CLASS = ['hover', '-active', 'component', 'border'];

export function colorClasses(lightColors: SemanticColors): string[] {
    return Object.keys(lightColors)
        .filter((path) => !WITHOUT_CLASS.some((word) => semanticName(path).includes(word)))
        .map((path) => {
            const property = path.includes('foreground') ? 'color' : 'background-color';
            return classPath(semanticName(path), property, semanticVariable(path));
        });
}

/**
 * Tailwind 4-tema for spacing og fontstørrelse. Skalaene er håndskrevet CSS i denne pakken,
 * så navnene leses rett fra kildefilene i rekkefølgen der. `@theme inline` trengs fordi
 * verdiene endrer seg med `[data-density]` og breakpoint.
 */
type TailwindScale = { css: string; file: string; varPrefix: string; namespace: string; reset?: string[] };

export const TAILWIND_SCALES: Omit<TailwindScale, 'css'>[] = [
    { file: 'css/spacing.css', varPrefix: '--ix-spacing-', namespace: 'spacing' },
    // Tailwind parrer `--text-lg` med sin egen linjehøyde, som ellers overstyrer `.ix-body`.
    { file: 'css/typography.css', varPrefix: '--ix-font-size-', namespace: 'text', reset: ['--line-height'] },
];

function keys({ css, file, varPrefix }: TailwindScale): string[] {
    const out = new Set<string>();
    postcss.parse(css).walkDecls((d) => {
        if (d.prop.startsWith(varPrefix) && d.prop.length > varPrefix.length) out.add(d.prop.slice(varPrefix.length));
    });
    if (!out.size) throw new Error(`Fant ingen ${varPrefix}*-variabler i ${file}. Er filen flyttet eller endret?`);
    return [...out];
}

export function tailwindTheme(version: string, scales: TailwindScale[]): string {
    const lines = scales.flatMap((s) =>
        keys(s).flatMap((k) => [
            `    --${s.namespace}-${k}: var(${s.varPrefix}${k});`,
            ...(s.reset ?? []).map((suffix) => `    --${s.namespace}-${k}${suffix}: initial;`),
        ])
    );
    return `${header(version)}@theme inline {\n${lines.join('\n')}\n}\n`;
}
