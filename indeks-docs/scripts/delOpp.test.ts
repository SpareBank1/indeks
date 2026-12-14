import { describe, expect, it } from 'vitest';
import { delOpp } from './delOpp';

const md = `# Button

Button lar brukeren utføre en [handling](/docs/x.md).<!-- -->

## Egnet til[​](#egnet-til "Direct link to Egnet til")

* Handlinger som \`lagre\`

\`\`\`html
## ikke en overskrift
<button class="ix-button">Send</button>
\`\`\`

| Prop | Type |
| ---- | ---- |
| \`loading\` | boolean |

### Laster[​](#laster "Direct link to Laster")

Tekst med \\~16px og \\[tittel].
`;

describe('delOpp', () => {
    const seksjoner = delOpp(md, '/docs/komponenter/button');

    it('lager én seksjon for innledningen og én per h2 og h3', () => {
        expect(seksjoner.map((s) => [s.overskrift, s.anker])).toEqual([
            ['', ''],
            ['Egnet til', 'egnet-til'],
            ['Laster', 'laster'],
        ]);
        expect(seksjoner.every((s) => s.side === 'Button' && s.url === '/docs/komponenter/button')).toBe(true);
    });

    it('fjerner escapes fra llms-txt', () => {
        expect(seksjoner[2].tekst).toBe('Tekst med ~16px og [tittel].');
    });

    it('fjerner lenke-URL-er og markdown, men beholder kode og tabeller', () => {
        expect(seksjoner[0].tekst).toBe('Button lar brukeren utføre en handling.');
        expect(seksjoner[1].tekst).toBe(
            'Handlinger som lagre ikke en overskrift <button class="ix-button">Send</button> Prop Type loading boolean',
        );
    });
});
