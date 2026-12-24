import assert from 'node:assert/strict';
import { test } from 'node:test';
import postcss from 'postcss';
import { sjekk } from './check-css-linjehoyde.ts';

const tokens = (css: string) => sjekk(postcss.parse(css), 'x.css').map((b) => b.token);

const fiks = (css: string) => {
    const root = postcss.parse(css);
    sjekk(root, 'x.css', true);
    return root.toString();
};

test('1.2 og 120 % skal være short', () => {
    assert.deepEqual(tokens('.a { line-height: 1.2; } .b { line-height: 120%; }'), [
        'var(--ix-line-height-short)',
        'var(--ix-line-height-short)',
    ]);
});

test('1.5 og 150 % skal være long', () => {
    assert.deepEqual(tokens('.a { line-height: 1.5; } .b { line-height: 150%; }'), [
        'var(--ix-line-height-long)',
        'var(--ix-line-height-long)',
    ]);
});

test('andre tall og tokens gir ingen brudd', () => {
    assert.deepEqual(
        tokens(
            '.a { line-height: 1.125; } .b { line-height: var(--ix-line-height-component); } .c { line-height: 24px; }'
        ),
        []
    );
});

test('--fix bytter tallet med tokenet, og er idempotent', () => {
    const ut = fiks('.a { line-height: 1.2; }');
    assert.equal(ut, '.a { line-height: var(--ix-line-height-short); }');
    assert.equal(fiks(ut), ut);
});
