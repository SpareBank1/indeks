import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildColorScaleVariables } from '../generate';
import { main } from '../kommandoer';

const feil = vi.spyOn(console, 'error').mockImplementation(() => {});
afterEach(() => feil.mockClear());

function kjør(args: string[]) {
    const cwd = mkdtempSync(join(tmpdir(), 'indeks-kommando-'));
    let stdout = '';
    const status = main(args, { cwd, versjon: '9.9.9', stdout: (t) => (stdout += t) });
    return { cwd, status, stdout, stderr: feil.mock.calls.map((c) => c.join(' ')).join('\n') };
}

const tema = {
    name: 'testtema',
    colors: { brand: '#663399', success: '#00885B', info: '#467CA4', danger: '#C94E4F', warning: '#AF6500', gray: '#6D7888', neutral: '#AF6516' },
};

describe('build-colors', () => {
    it('lager web-CSS for de innebygde temaene, med det semantiske laget', () => {
        const { cwd, status } = kjør(['build-colors', 'platform=web', 'path=ut']);
        expect(status).toBe(0);
        expect(readdirSync(join(cwd, 'ut')).sort()).toEqual(['colors.css', 'tailwind-colors.css', 'themes']);
    });

    it('skriver bare temafilen for et eget tema, så det semantiske laget kommer fra pakken', () => {
        const cwd = mkdtempSync(join(tmpdir(), 'indeks-kommando-'));
        writeFileSync(join(cwd, 'tema.json'), JSON.stringify(tema));
        expect(main(['build-colors', 'platform=web', 'path=ut', 'theme=./tema.json'], { cwd })).toBe(0);
        expect(readdirSync(join(cwd, 'ut'))).toEqual(['themes']);
        expect(readdirSync(join(cwd, 'ut/themes'))).toEqual(['testtema.css']);
    });

    it('skriver alt for native også med eget tema, og tar med versjonen', () => {
        const cwd = mkdtempSync(join(tmpdir(), 'indeks-kommando-'));
        writeFileSync(join(cwd, 'tema.json'), JSON.stringify(tema));
        expect(main(['build-colors', 'platform=android', 'path=ut', 'theme=tema.json'], { cwd, versjon: '9.9.9' })).toBe(0);
        expect(readFileSync(join(cwd, 'ut/Colors.kt'), 'utf-8')).toContain('Indeks Tokens versjon: 9.9.9');
    });

    it.each([
        [['bogus'], 'Ukjent kommando: bogus'],
        [[], 'Ukjent kommando: (ingen)'],
        [['build-colors', 'platform=web'], 'Usage: build-colors'],
        [['build-colors', 'platform=windows', 'path=ut'], 'Ukjent plattform: windows'],
        [['build-colors', 'platform=web', 'path=ut', 'theme=finnes-ikke.json'], 'Failed to load theme'],
    ])('%j gir exit 1 med forklaring', (args, melding) => {
        const { status, stderr } = kjør(args);
        expect(status).toBe(1);
        expect(stderr).toContain(melding);
    });

    it('avviser en temafil uten colors', () => {
        const cwd = mkdtempSync(join(tmpdir(), 'indeks-kommando-'));
        writeFileSync(join(cwd, 'tema.json'), '{ "name": "x" }');
        expect(main(['build-colors', 'platform=web', 'path=ut', 'theme=tema.json'], { cwd })).toBe(1);
        expect(feil.mock.calls.join('')).toContain('Must be JSON with a "colors" object');
    });
});

describe('build-scale', () => {
    const lilla = buildColorScaleVariables('brand', '#7A1FA2');

    it('skriver skalaen som CSS på :root til stdout, med de samme verdiene som generate', () => {
        const { status, stdout } = kjør(['build-scale', 'color=#7A1FA2']);
        expect(status).toBe(0);
        expect(stdout.startsWith(':root {\n')).toBe(true);
        for (const [navn, verdi] of Object.entries(lilla)) expect(stdout).toContain(`${navn}: ${verdi};`);
    });

    it('godtar en selektor med = i, for en seksjon med data-ix-theme', () => {
        expect(kjør(['build-scale', 'color=#7A1FA2', 'selector=[data-ix-theme="bedrift-123"]']).stdout).toMatch(
            /^\[data-ix-theme="bedrift-123"\] \{/
        );
    });

    it('gir style-verdi og JSON, og skriver til fil med path', () => {
        expect(kjør(['build-scale', 'color=#7A1FA2', 'format=style']).stdout).toMatch(/^--ii-primitive-brand-0: #\w{6}; /);
        const { cwd, stdout } = kjør(['build-scale', 'color=#7A1FA2', 'name=gray', 'format=json', 'path=ut/gray.json']);
        expect(stdout).toBe('');
        expect(JSON.parse(readFileSync(join(cwd, 'ut/gray.json'), 'utf-8'))['--ii-primitive-gray-0']).toBe('#FFFFFF');
    });

    it.each([
        [['build-scale'], 'build-scale color='],
        [['build-scale', 'color=#7A1FA2', 'name=lilla'], 'Ukjent skala: lilla'],
        [['build-scale', 'color=#7A1FA2', 'format=yaml'], 'Ukjent format: yaml'],
        [['build-scale', 'color=lab(50% 20 30)'], 'format vi ikke støtter'],
    ])('%j gir exit 1 med forklaring', (args, melding) => {
        const { status, stderr } = kjør(args);
        expect(status).toBe(1);
        expect(stderr).toContain(melding);
    });
});
