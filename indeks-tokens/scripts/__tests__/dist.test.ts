// Røyktest av det publiserte: dist/cli.js (npx uten tsx), dist/generate.js og dist/index.css.
// Kommandoene testes i kommandoer.test.ts. Turbo bygger pakken før testen (indeks-tokens/turbo.json),
// og testen bygger ikke selv, for da sletter den dist mens andre oppgaver leser den.

import { spawnSync } from 'child_process';
import { existsSync, mkdtempSync, readFileSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { beforeAll, describe, expect, it } from 'vitest';

const packageDir = resolve(import.meta.dirname, '../..');
const cli = join(packageDir, 'dist/cli.js');
const version = JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf-8')).version;

function run(args: string[]) {
    const dir = mkdtempSync(join(tmpdir(), 'indeks-cli-'));
    const r = spawnSync('node', [cli, ...args], { cwd: dir, encoding: 'utf-8' });
    return { dir, status: r.status, output: r.stdout + r.stderr };
}

beforeAll(() => {
    if (!existsSync(cli)) throw new Error('dist/ mangler. Kjør `pnpm build` i indeks-tokens først.');
});

describe('dist/cli.js', () => {
    it('starter med en node-shebang', () => {
        expect(readFileSync(cli, 'utf-8').split('\n')[0]).toBe('#!/usr/bin/env node');
    });

    it('har pakkeversjonen bakt inn og gir bare gyldige Kotlin-navn', () => {
        const { dir, status } = run(['build-colors', 'platform=android', 'path=./ut']);
        expect(status).toBe(0);
        const kt = readFileSync(join(dir, 'ut/Colors.kt'), 'utf-8');
        expect(kt).toContain(`Indeks Tokens versjon: ${version}`);
        expect([...kt.matchAll(/val (\S+) =/g)].every(([, name]) => /^[a-z][A-Za-z0-9]*$/.test(name))).toBe(true);
    });

    it('gir exit-koden videre til prosessen', () => {
        expect(run(['bogus']).status).toBe(1);
        expect(run(['build-scale', 'color=#7A1FA2']).status).toBe(0);
    });
});

describe('dist/generate.js', () => {
    it('eksporterer API-et og gir en skala som variabler', async () => {
        const mod = await import(join(packageDir, 'dist/generate.js'));
        const vars = mod.buildColorScaleVariables('brand', '#0078D8');
        expect(vars['--ii-primitive-brand-0']).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(vars['--ii-primitive-brand-950']).toMatch(/^#[0-9a-fA-F]{6}$/);
        for (const name of ['applyColorScaleVariables', 'removeColorScaleVariables', 'colorScaleVariablesToCss', 'colorScaleVariablesToStyle', 'getOriginChroma'])
            expect(typeof mod[name]).toBe('function');
    });
});

describe('dist/index.css', () => {
    it('har sb1-primitivene, det semantiske laget og temakroken', () => {
        const css = readFileSync(join(packageDir, 'dist/index.css'), 'utf-8');
        expect(css).toContain('--ii-primitive-brand-600:');
        expect(css).toContain('--ix-color-background-default:');
        expect(css).toContain('[data-ix-theme]');
    });
});
