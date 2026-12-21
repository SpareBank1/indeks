// Lager build/sokeindeks.json fra markdown-filene llms-txt legger i build/docs.
import fs from 'node:fs';
import path from 'node:path';
import { delOpp, type Seksjon } from './delOpp.ts';

const build = path.resolve(import.meta.dirname, '../build');
const filer = fs
    .globSync('docs/**/*.md', { cwd: build })
    // Endringsloggen gir treff på hvert komponentnavn i hver versjon. ADR-malen er ikke innhold.
    .filter((f) => !f.startsWith('docs/endringslogg') && f !== 'docs/adr/template.md')
    .sort();

const seksjoner: Seksjon[] = filer.flatMap((f) =>
    delOpp(fs.readFileSync(path.join(build, f), 'utf8'), '/' + f.replace(/\.md$/, ''))
);
if (!seksjoner.length) throw new Error('Fant ingen markdown i build/docs. Er llms-txt-pluginen slått av?');

const json = JSON.stringify(seksjoner);
fs.writeFileSync(path.join(build, 'sokeindeks.json'), json);
console.log(
    `sokeindeks.json: ${seksjoner.length} seksjoner fra ${filer.length} sider, ${Math.round(json.length / 1024)} KB`
);
