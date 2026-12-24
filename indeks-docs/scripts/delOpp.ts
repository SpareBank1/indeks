// Deler markdown-filene llms-txt legger i build/docs i seksjoner til søkeindeksen. Kjøres av Node
// etter bygget, så fila importerer ingenting.

export type Seksjon = {
    side: string;
    /** Sti uten baseUrl, som `/docs/komponenter/button`. */
    url: string;
    /** Tom for innledningen før første overskrift. */
    overskrift: string;
    anker: string;
    tekst: string;
};

// `## Egnet til[\u200b](#egnet-til "Direct link to Egnet til")` fra llms-txt.
const OVERSKRIFT = /^(#{1,3}) (.*?)(?:\[\u200b\]\(#([^\s)]+)[^)]*\))?\s*$/;

function rens(linje: string): string {
    return (
        linje
            .replace(/<!-- -->/g, '')
            .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
            // llms-txt escaper tegn som `\~16px` og `\[tittel]`.
            .replace(/\\([\\`*_{}[\]()#+\-.!|~<>"])/g, '$1')
            .replace(/[*`]/g, '')
            .replace(/\|/g, ' ')
            .replace(/^\s*(?:[-+]|\d+\.)\s+/, '')
            .replace(/\s+/g, ' ')
            .replace(/ ([,.:;)])(?=\s|$)/g, '$1')
            .replace(/\( /g, '(')
            .trim()
    );
}

/** Deler en markdown-side fra bygget i én seksjon per h2 og h3. */
export function delOpp(md: string, url: string): Seksjon[] {
    const seksjoner: Seksjon[] = [];
    let side = '';
    let nå: Seksjon | null = null;
    let tekst: string[] = [];
    let iKode = false;

    const avslutt = () => {
        if (!nå) return;
        nå.tekst = tekst.join(' ');
        if (nå.tekst || nå.overskrift) seksjoner.push(nå);
    };

    for (const linje of md.split('\n')) {
        if (/^\s*```/.test(linje)) {
            iKode = !iKode;
            continue;
        }
        const m = iKode ? null : OVERSKRIFT.exec(linje);
        if (m && m[1].length === 1 && !side) {
            side = rens(m[2]);
            nå = { side, url, overskrift: '', anker: '', tekst: '' };
            continue;
        }
        if (m && m[1].length > 1 && m[3]) {
            avslutt();
            nå = { side, url, overskrift: rens(m[2]), anker: m[3], tekst: '' };
            tekst = [];
            continue;
        }
        // Tabellskiller som `| --- | :-: |`.
        if (/^[\s|:-]+$/.test(linje)) continue;
        const renset = rens(linje.replace(/^#+ /, ''));
        if (renset) tekst.push(renset);
    }
    avslutt();
    return seksjoner;
}
