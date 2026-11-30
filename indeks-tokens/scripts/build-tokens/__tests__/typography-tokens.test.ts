import { describe, it, expect } from 'vitest';
import typography from '../../../tokens/typography.json';

// pow() mangler i Chrome < 120 og Firefox < 118, som er innenfor browserslist.
// Faktoren skrives ferdig utregnet, så --ii-font-base-size fortsatt kan overstyres.
describe('font-size-tokens', () => {
    const sizes = Object.entries(typography.font.size);

    it.each(sizes)('%s er base-size ganget med et tall', (_, token) => {
        expect(token.value).toMatch(/^(var\(--ii-font-base-size\)|calc\(var\(--ii-font-base-size\) \* \d+(\.\d+)?\))$/);
    });
});
