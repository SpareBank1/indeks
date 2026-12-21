import assert from 'node:assert/strict';
import { test } from 'node:test';
import postcss from 'postcss';
import { sjekk } from './check-css-host.ts';

const selektorer = (css: string) => sjekk(postcss.parse(css), 'x.css').map((b) => b.selektor);

test(':root uten :host gir brudd, også inne i :where() og @media', () => {
    assert.deepEqual(selektorer(':root { --a: 1; } @media (forced-colors: active) { :where(:root) { --b: 1; } }'), [
        ':root',
        ':where(:root)',
    ]);
});

test(':root med :host gir ingen brudd', () => {
    assert.deepEqual(selektorer(':root, :host { --a: 1; } :where(:root, :host, .ix-body) { --b: 1; }'), []);
});

test('selektorer uten :root gir ingen brudd', () => {
    assert.deepEqual(selektorer('.ix-body { --a: 1; } :where(html, :host) { tab-size: 4; }'), []);
});
