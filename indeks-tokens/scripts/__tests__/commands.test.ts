import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildColorScaleVariables } from '../generate';
import { USAGE, main } from '../commands';

const error = vi.spyOn(console, 'error').mockImplementation(() => {});
afterEach(() => error.mockClear());

function run(args: string[]) {
    const cwd = mkdtempSync(join(tmpdir(), 'indeks-kommando-'));
    let stdout = '';
    const status = main(args, { cwd, version: '9.9.9', stdout: (t) => (stdout += t) });
    return { cwd, status, stdout, stderr: error.mock.calls.map((c) => c.join(' ')).join('\n') };
}

const theme = {
    name: 'testtema',
    colors: { brand: '#663399', success: '#00885B', info: '#467CA4', danger: '#C94E4F', warning: '#AF6500', gray: '#6D7888', neutral: '#AF6516' },
};

describe('build-colors', () => {
    it('lager web-CSS for de innebygde temaene, med det semantiske laget', () => {
        const { cwd, status } = run(['build-colors', 'platform=web', 'path=ut']);
        expect(status).toBe(0);
        expect(readdirSync(join(cwd, 'ut')).sort()).toEqual(['colors.css', 'tailwind-colors.css', 'themes']);
    });

    it('skriver bare temafilen for et eget tema, så det semantiske laget kommer fra pakken', () => {
        const cwd = mkdtempSync(join(tmpdir(), 'indeks-kommando-'));
        writeFileSync(join(cwd, 'tema.json'), JSON.stringify(theme));
        expect(main(['build-colors', 'platform=web', 'path=ut', 'theme=./tema.json'], { cwd })).toBe(0);
        expect(readdirSync(join(cwd, 'ut'))).toEqual(['themes']);
        expect(readdirSync(join(cwd, 'ut/themes'))).toEqual(['testtema.css']);
    });

    it('skriver alt for native også med eget tema, og tar med versjonen', () => {
        const cwd = mkdtempSync(join(tmpdir(), 'indeks-kommando-'));
        writeFileSync(join(cwd, 'tema.json'), JSON.stringify(theme));
        expect(main(['build-colors', 'platform=android', 'path=ut', 'theme=tema.json'], { cwd, version: '9.9.9' })).toBe(0);
        expect(readFileSync(join(cwd, 'ut/Colors.kt'), 'utf-8')).toContain('Indeks Tokens versjon: 9.9.9');
    });

    it.each([
        [['bogus'], 'Ukjent kommando: bogus'],
        [[], 'Ukjent kommando: (ingen)'],
        [['build-colors', 'platform=web'], 'Usage: build-colors'],
        [['build-colors', 'platform=windows', 'path=ut'], 'Ukjent plattform: windows'],
        [['build-colors', 'platform=web', 'path=ut', 'theme=finnes-ikke.json'], 'Failed to load theme'],
    ])('%j gir exit 1 med forklaring', (args, message) => {
        const { status, stderr } = run(args);
        expect(status).toBe(1);
        expect(stderr).toContain(message);
    });

    it('avviser en temafil uten colors', () => {
        const cwd = mkdtempSync(join(tmpdir(), 'indeks-kommando-'));
        writeFileSync(join(cwd, 'tema.json'), '{ "name": "x" }');
        expect(main(['build-colors', 'platform=web', 'path=ut', 'theme=tema.json'], { cwd })).toBe(1);
        expect(error.mock.calls.join('')).toContain('Must be JSON with a "colors" object');
    });
});

describe('build-scale', () => {
    const purple = buildColorScaleVariables('brand', '#7A1FA2');

    it('skriver skalaen som CSS på :root til stdout, med de samme verdiene som generate', () => {
        const { status, stdout } = run(['build-scale', 'color=#7A1FA2']);
        expect(status).toBe(0);
        expect(stdout.startsWith(':root {\n')).toBe(true);
        for (const [name, value] of Object.entries(purple)) expect(stdout).toContain(`${name}: ${value};`);
    });

    it('godtar en selektor med = i, for en seksjon med data-ix-theme', () => {
        expect(run(['build-scale', 'color=#7A1FA2', 'selector=[data-ix-theme="bedrift-123"]']).stdout).toMatch(
            /^\[data-ix-theme="bedrift-123"\] \{/
        );
    });

    it('gir style-verdi og JSON, og skriver til fil med path', () => {
        expect(run(['build-scale', 'color=#7A1FA2', 'format=style']).stdout).toMatch(/^--ii-primitive-brand-0: #\w{6}; /);
        const { cwd, stdout } = run(['build-scale', 'color=#7A1FA2', 'name=gray', 'format=json', 'path=ut/gray.json']);
        expect(stdout).toBe('');
        expect(JSON.parse(readFileSync(join(cwd, 'ut/gray.json'), 'utf-8'))['--ii-primitive-gray-0']).toBe('#FFFFFF');
    });

    it.each([
        [['build-scale'], 'build-scale color='],
        [['build-scale', 'color=#7A1FA2', 'name=lilla'], 'Ukjent skala: lilla'],
        [['build-scale', 'color=#7A1FA2', 'format=yaml'], 'Ukjent format: yaml'],
        [['build-scale', 'color=lab(50% 20 30)'], 'format vi ikke støtter'],
    ])('%j gir exit 1 med forklaring', (args, message) => {
        const { status, stderr } = run(args);
        expect(status).toBe(1);
        expect(stderr).toContain(message);
    });
});

describe('argumenter og standardverdier', () => {
    it('hopper over argumenter uten navn eller verdi', () => {
        const { status, stdout } = run(['build-scale', 'color=#7A1FA2', 'name=', '=gray', 'format']);
        expect(status).toBe(0);
        expect(stdout).toContain('--ii-primitive-brand-0');
    });

    it('et temanavn uten punktum eller skråstrek gir sb1, ikke en fil', () => {
        const { cwd, status } = run(['build-colors', 'platform=web', 'path=ut', 'theme=sb1']);
        expect(status).toBe(0);
        expect(readdirSync(join(cwd, 'ut/themes'))).toEqual(['sb1.css']);
    });

    it('avviser en temafil som er null', () => {
        const cwd = mkdtempSync(join(tmpdir(), 'indeks-kommando-'));
        writeFileSync(join(cwd, 'tema.json'), 'null');
        expect(main(['build-colors', 'platform=web', 'path=ut', 'theme=tema.json'], { cwd })).toBe(1);
        expect(error.mock.calls.join('')).toContain('Invalid theme file: tema.json');
    });

    it('lager mapper som mangler for path', () => {
        const { cwd, status } = run(['build-scale', 'color=#7A1FA2', 'path=a/b/c.css']);
        expect(status).toBe(0);
        expect(readFileSync(join(cwd, 'a/b/c.css'), 'utf-8')).toMatch(/^:root \{/);
    });

    it('bruker versjon dev og process.stdout når miljøet ikke er gitt', () => {
        const writeFiles = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
        expect(main(['build-scale', 'color=#7A1FA2', 'format=style'])).toBe(0);
        expect(writeFiles.mock.calls.join('')).toMatch(/^--ii-primitive-brand-0/);
        writeFiles.mockRestore();
        const cwd = mkdtempSync(join(tmpdir(), 'indeks-kommando-'));
        expect(main(['build-colors', 'platform=android', 'path=ut'], { cwd })).toBe(0);
        expect(readFileSync(join(cwd, 'ut/Colors.kt'), 'utf-8')).toContain('Indeks Tokens versjon: dev');
    });

    it('lister gyldige valg i bruksteksten og feilmeldingene', () => {
        expect(USAGE).toBe(
            'Usage: build-colors platform=<figma|web|android|ios> path=<output-path> [theme=<theme-file-path>]\n' +
                '       build-scale color=<hex|rgb()|hsl()> [name=<brand|neutral|success|danger|warning|info|gray|brand-himmel>] [selector=<css-selector>] [format=<css|style|json>] [path=<output-file>]'
        );
        expect(run(['build-scale', 'color=#fff', 'name=x']).stderr).toBe(
            'Ukjent skala: x. Bruk brand, neutral, success, danger, warning, info, gray, brand-himmel.'
        );
        error.mockClear();
        expect(run(['build-scale', 'color=#fff', 'format=x']).stderr).toBe('Ukjent format: x. Bruk css, style, json.');
    });
});
