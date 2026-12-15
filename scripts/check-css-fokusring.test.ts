import assert from 'node:assert/strict';
import { test } from 'node:test';
import postcss from 'postcss';
import { sjekk } from './check-css-fokusring.ts';

const regler = (css: string) => sjekk(postcss.parse(css), 'x.css').map((b) => b.regel);

const fiks = (css: string) => {
    const root = postcss.parse(css);
    const rest = sjekk(root, 'x.css', true).map((b) => b.regel);
    return { css: root.toString(), rest };
};

const GAMMEL = `.a {
    outline: var(--ix-outline-width-default) solid transparent;
}
.a:focus-visible {
    outline-color: var(--ix-color-border-focus-default);
}`;

const NY = `.a {
    outline: var(--ix-outline-width-default) var(--ix-outline-style-default, solid) transparent;
}
.a:focus-visible {
    outline-style: solid;
    outline-color: var(--ix-outline-color-focus, var(--ix-color-border-focus-default));
}`;

test('det gamle mønsteret gir brudd i hvile og på fokusfargen', () => {
    assert.deepEqual(regler(GAMMEL), ['hvile', 'fokusfarge']);
});

test('det nye mønsteret gir ingen brudd', () => {
    assert.deepEqual(regler(NY), []);
});

test('--fix gir det nye mønsteret, og er idempotent', () => {
    const forste = fiks(GAMMEL);
    assert.equal(forste.css, NY);
    assert.deepEqual(forste.rest, []);
    assert.equal(fiks(forste.css).css, NY);
});

test('fokusfarge uten outline-style: solid gir brudd', () => {
    const css = `.a:focus { outline-color: var(--ix-outline-color-focus, var(--ix-color-border-focus-default)); }`;
    assert.deepEqual(regler(css), ['fokusstil']);
});

test('formateringen av var() avgjør ikke', () => {
    const uten = `.a:focus { outline-color: var(--ix-outline-color-focus,var(--ix-color-border-focus-default)); }`;
    assert.deepEqual(regler(uten), ['fokusstil']);
    assert.match(fiks(uten).css, /outline-style: solid;/);

    const luft = `.a:focus { outline-color: var( --ix-color-border-focus-default ); }`;
    assert.deepEqual(regler(luft), ['fokusfarge']);
});

test('outline-style: solid fra før blir ikke lagt til en gang til', () => {
    const css = `.a:focus { outline-style: solid; outline-color: var(--ix-color-border-focus-default); }`;
    assert.equal(fiks(css).css.match(/outline-style/g)?.length, 1);
});

test('outline-color: transparent gir brudd, og rettes ikke av --fix', () => {
    const css = `.a:focus-visible + label::before { outline-color: transparent; }`;
    assert.deepEqual(regler(css), ['transparent']);
    assert.deepEqual(fiks(css).rest, ['transparent']);
});

test('outline: none og border med transparent gir ingen brudd', () => {
    assert.deepEqual(regler(`.a { outline: none; border: 1px solid transparent; }`), []);
});
