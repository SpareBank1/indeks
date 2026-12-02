import { describe, it, expect } from 'vitest';
import { buildSemanticColorsCss } from '../web';

const semanticColors = {
    light: { background: { default: 'neutral.0' } },
    dark: { background: { default: 'neutral.950' } },
};

function block(css: string, selector: string) {
    const start = css.indexOf(selector);
    return css.slice(start, css.indexOf('}', start));
}

describe('buildSemanticColorsCss color-scheme', () => {
    const css = buildSemanticColorsCss(semanticColors);

    it('setter light der lyse tokens gjelder', () => {
        expect(block(css, ':root, :host, .ix-light-mode')).toContain('color-scheme: light;');
    });

    it('setter dark på .ix-dark-mode', () => {
        expect(block(css, '.ix-dark-mode {')).toContain('color-scheme: dark;');
    });

    it('setter dark bak prefers-color-scheme og .regard-color-scheme-preference', () => {
        const media = block(css, '@media (prefers-color-scheme: dark)');
        expect(media).toContain('.regard-color-scheme-preference');
        expect(media).toContain('color-scheme: dark;');
    });
});
