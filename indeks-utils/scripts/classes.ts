// Utility-klassene: én klasse per token med `_property`, og fargeklasser fra de semantiske navnene.

import postcss from 'postcss';
import {
    cssName,
    flattenTokens,
    semanticName,
    semanticVariable,
    generatedHeader,
    type SemanticRefs,
    type TokensByType,
} from '../../indeks-tokens/scripts/tokens';

const utilityRule = (name: string, property: string, variable: string) => `.ix-${name} {\n\t${property}: var(${variable});\n}`;

export function tokenClasses(tokensByType: TokensByType): string[] {
    return Object.entries(tokensByType).flatMap(([type, tokenGroup]) =>
        flattenTokens(tokenGroup, type)
            .filter((t) => !t.internal && t.property)
            .map((t) => utilityRule(t.classPath.join('-'), t.property!, cssName(t)))
    );
}

// Tilstander (hover, active), komponentfarger og border får ikke egen klasse.
// «-active» med bindestrek, så «interactive» ikke filtreres bort.
const WITHOUT_CLASS = ['hover', '-active', 'component', 'border'];

export function colorClasses(lightRefs: SemanticRefs): string[] {
    return Object.keys(lightRefs)
        .filter((path) => !WITHOUT_CLASS.some((word) => semanticName(path).includes(word)))
        .map((path) => {
            const property = path.includes('foreground') ? 'color' : 'background-color';
            return utilityRule(semanticName(path), property, semanticVariable(path));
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

function variableNames({ css, file, varPrefix }: TailwindScale): string[] {
    const names = new Set<string>();
    postcss.parse(css).walkDecls((declaration) => {
        if (declaration.prop.startsWith(varPrefix) && declaration.prop.length > varPrefix.length) names.add(declaration.prop.slice(varPrefix.length));
    });
    if (!names.size) throw new Error(`Fant ingen ${varPrefix}*-variabler i ${file}. Er filen flyttet eller endret?`);
    return [...names];
}

export function tailwindTheme(version: string, scales: TailwindScale[]): string {
    const lines = scales.flatMap((scale) =>
        variableNames(scale).flatMap((name) => [
            `    --${scale.namespace}-${name}: var(${scale.varPrefix}${name});`,
            ...(scale.reset ?? []).map((suffix) => `    --${scale.namespace}-${name}${suffix}: initial;`),
        ])
    );
    return `${generatedHeader(version)}@theme inline {\n${lines.join('\n')}\n}\n`;
}
