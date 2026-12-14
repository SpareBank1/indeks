// PROBE: to høykontrasttemaer for utprøving i Storybook og eksempel-appen (ADR-DS-015).
// Branchen merges ikke. Fila publiseres ikke som en del av noen pakke.
//
// - AAA: dagens tokens, flyttet langs sin egen skala til kontrasten holder.
// - Windows-lik: fem farger per modus, lik paletten Chromium bruker når
//   tvungne farger emuleres, koblet til tokens med regler per kategori.

import fs from 'node:fs';
import path from 'node:path';
import Color from 'colorjs.io';
import { themes } from '../../themes';
import { DEFAULT_STEPS } from '../../themes/types';
import { buildTheme } from './buildThemeColors';
import { buildSemanticColors } from './buildSemanticColors';
import { flattenObject } from '../utils';
import dark from '../../tokens/colors/from-figma/02 Semantic colors.Dark.json';
import light from '../../tokens/colors/from-figma/02 Semantic colors.Light.json';

type Mode = 'light' | 'dark';
type Tokens = Record<string, string>;

const theme = buildTheme(themes[0]);
const scales = theme.colors as unknown as Record<string, Record<string, string>>;
const semantic = buildSemanticColors(light, dark);
const refs: Record<Mode, Tokens> = {
    light: flattenObject<string>(semantic.light),
    dark: flattenObject<string>(semantic.dark),
};

const cssName = (token: string) => `--ix-color-${token.replace(/\./g, '-')}`;
const primitive = (ref: string) => `var(--ii-primitive-${ref.replace(/\./g, '-')})`;
const parseRef = (ref: string) => {
    const match = /^([a-z-]+)\.(\d+)$/.exec(ref);
    return match ? { scale: match[1], step: Number(match[2]) } : null;
};
const hex = (ref: string) => {
    const parsed = parseRef(ref);
    return parsed ? scales[parsed.scale]?.[parsed.step] : ref;
};
const contrast = (a: string, b: string) => new Color(a).contrast(new Color(b), 'WCAG21');
const luminance = (c: string) => new Color(c).luminance;

// ── AAA ──────────────────────────────────────────────────────────────────────

const PAGE = ['background.default', 'background.tinted', 'surface.main.default', 'surface.main.hover'];
const STATUS = ['danger', 'info', 'success', 'warning'];

/** Mål og bakgrunner tokenet skal holde mot. null = ikke rør. */
function aaaRule(token: string): { target: number; against: string[] } | null {
    if (/^(background|surface)\.|^component\.logo|disabled|^fill\.interactive|^fill\.[a-z]+\.subtle/.test(token)) return null;
    if (/^foreground\.inverse|^component\.button\.primary\.foreground/.test(token)) return null;

    const status = STATUS.find((s) => token.includes(`.${s}.`) || token.endsWith(`.${s}`));
    const page = status ? [...PAGE, `surface.${status}.default`, `fill.${status}.subtle`] : PAGE;

    if (/^foreground\.|^component\.button\.[a-z]+\.foreground/.test(token)) return { target: 7, against: page };
    if (/^fill\.[a-z]+\.default/.test(token)) return { target: 7, against: ['foreground.inverse.default'] };
    if (/^component\.button\.primary\.fill/.test(token)) {
        const fg = token.includes('danger') ? 'foreground.danger' : 'foreground.default';
        return { target: 7, against: [`component.button.primary.${fg}`] };
    }
    if (/^border\.focus|^border\.[a-z]+\.emphasis|^component\.button\.[a-z]+\.border/.test(token)) {
        return { target: 4.5, against: page };
    }
    if (/^border\./.test(token)) return { target: 3, against: page };
    return null;
}

function buildAaa(mode: Mode): { tokens: Tokens; report: string[] } {
    const source = refs[mode];
    const tokens: Tokens = {};
    const report: string[] = [];

    // Grunntokenet først, så hover/active kan flyttes like mange trinn og beholde avstanden.
    const variant = /[-.](hover|active)$/;
    const base = (t: string) => t.replace(variant, '').replace(/\.$/, '');
    const shifts: Record<string, number> = {};
    const ordered = Object.entries(source).sort(([a], [b]) => Number(variant.test(a)) - Number(variant.test(b)));

    for (const [token, ref] of ordered) {
        const rule = aaaRule(token);
        const parsed = parseRef(ref);
        if (!rule || !parsed) continue;

        const backgrounds = rule.against.map((t) => source[t]).filter(Boolean).map(hex);
        const worst = (c: string) => Math.min(...backgrounds.map((b) => contrast(c, b)));
        const shift = variant.test(token) ? (shifts[base(token)] ?? 0) : 0;
        const startStep = DEFAULT_STEPS.includes(parsed.step + shift as never) ? parsed.step + shift : parsed.step;
        const current = hex(ref);
        if (shift === 0 && worst(current) >= rule.target) continue;

        // Flytt bort fra bakgrunnene: mørkere hvis de er lysere enn tokenet, ellers lysere.
        const darker = backgrounds.every((b) => luminance(b) > luminance(current));
        const candidates = DEFAULT_STEPS.filter((s) => (darker ? s >= startStep : s <= startStep)).sort(
            (a, b) => Math.abs(a - startStep) - Math.abs(b - startStep),
        );
        const step =
            candidates.find((s) => worst(scales[parsed.scale][s]) >= rule.target) ??
            candidates[candidates.length - 1] ??
            parsed.step;

        if (!variant.test(token)) shifts[token] = step - parsed.step;
        if (step === parsed.step) continue;
        const next = `${parsed.scale}.${step}`;
        tokens[token] = next;
        const after = worst(scales[parsed.scale][step]);
        report.push(
            `${mode} ${token}: ${ref} (${worst(current).toFixed(2)}) → ${next} (${after.toFixed(2)})${after < rule.target ? ' ⚠ når ikke målet' : ''}`,
        );
    }
    return { tokens, report };
}

// ── Windows-lik ──────────────────────────────────────────────────────────────

// Systemfargene Chromium bruker med forcedColors: 'active' (Highlight er lagt på Canvas).
const WINDOWS = {
    light: { bg: '#ffffff', fg: '#000000', link: '#00009f', accent: '#37336d', muted: '#600000' },
    dark: { bg: '#000000', fg: '#ffffff', link: '#ffff00', accent: '#00b8cc', muted: '#3ff23f' },
};

function windowsRule(token: string): keyof (typeof WINDOWS)['light'] | null {
    if (token.startsWith('component.logo')) return null;
    if (/disabled|read-only/.test(token)) return 'muted';
    if (token.includes('focus')) return 'accent';
    if (/^(background|surface)\./.test(token)) return 'bg';
    if (token.startsWith('foreground.link')) return 'link';
    if (token.startsWith('foreground.inverse')) return 'bg';
    if (token.startsWith('foreground.')) return 'fg';
    if (token.startsWith('border.')) return 'fg';
    if (/^fill\.interactive|^fill\.[a-z]+\.subtle/.test(token)) return 'bg';
    if (token.startsWith('fill.main')) return 'accent';
    if (token.startsWith('fill.')) return 'fg';
    if (token.startsWith('component.button.primary')) {
        if (token.includes('foreground')) return 'bg';
        return /hover|active/.test(token) ? 'accent' : 'fg';
    }
    if (token.startsWith('component.button')) {
        if (/foreground|border/.test(token)) return 'fg';
        return 'bg';
    }
    return null;
}

function buildWindows(mode: Mode): Tokens {
    const tokens: Tokens = {};
    for (const token of Object.keys(refs[mode])) {
        const role = windowsRule(token);
        if (role) tokens[token] = WINDOWS[mode][role];
    }
    return tokens;
}

// ── CSS ──────────────────────────────────────────────────────────────────────

const block = (selectors: string[], tokens: Tokens, value: (v: string) => string) =>
    `${selectors.join(',\n')} {\n${Object.entries(tokens)
        .map(([t, v]) => `    ${cssName(t)}: ${value(v)};`)
        .join('\n')}\n}\n`;

function themeCss(cls: string, lightTokens: Tokens, darkTokens: Tokens, value: (v: string) => string) {
    const lightSel = [`.${cls}`, `.ix-light-mode.${cls}`, `.ix-light-mode .${cls}`, `.${cls} .ix-light-mode`];
    const darkSel = [`.ix-dark-mode.${cls}`, `.ix-dark-mode .${cls}`, `.${cls} .ix-dark-mode`];
    const autoSel = [
        `.regard-color-scheme-preference.${cls}`,
        `.regard-color-scheme-preference .${cls}`,
        `.${cls} .regard-color-scheme-preference`,
    ];
    return [
        block(lightSel, lightTokens, value),
        block(darkSel, darkTokens, value),
        `@media (prefers-color-scheme: dark) {\n${block(autoSel, darkTokens, value)}}\n`,
    ].join('\n');
}

const aaaLight = buildAaa('light');
const aaaDark = buildAaa('dark');
// Hver blokk må ha alle tokens som endres i én av modusene. Ellers arver mørk
// modus den lyse verdien når klassen og .ix-dark-mode står på samme element.
for (const token of new Set([...Object.keys(aaaLight.tokens), ...Object.keys(aaaDark.tokens)])) {
    aaaLight.tokens[token] ??= refs.light[token];
    aaaDark.tokens[token] ??= refs.dark[token];
}

const css = [
    '/* PROBE (ADR-DS-015): høykontrasttemaer for utprøving. Ikke en del av noen pakke. */\n',
    '/* AAA: tekst 7:1, kanter med vekt og fokus 4.5:1, andre kanter 3:1. */',
    themeCss('ix-contrast-aaa', aaaLight.tokens, aaaDark.tokens, primitive),
    '/* Windows-lik: palett som Chromium bruker for tvungne farger. */',
    themeCss('ix-contrast-windows', buildWindows('light'), buildWindows('dark'), (v) => v),
    '.ix-contrast-windows *,\n.ix-contrast-windows *::before,\n.ix-contrast-windows *::after {\n    box-shadow: none !important;\n    text-shadow: none !important;\n}\n',
].join('\n');

const outPath = process.argv[2] ?? './dist/hoykontrast.css';
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, css);
fs.writeFileSync(outPath.replace(/\.css$/, '.rapport.txt'), [...aaaLight.report, ...aaaDark.report].join('\n') + '\n');
console.log(`Skrev ${outPath}: AAA ${aaaLight.report.length}/${aaaDark.report.length} endringer (lys/mørk)`);
