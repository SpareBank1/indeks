import { describe, expect, it } from 'vitest';
import { iPeriode } from './dato';
import { velgTema } from './velgTema';
import type { Tema } from './typer';

const jul = { fra: [12, 1], til: [1, 7] } as { fra: [number, number]; til: [number, number] };

describe('iPeriode', () => {
    it('håndterer periode over årsskiftet', () => {
        expect(iPeriode(new Date(2026, 10, 30), jul)).toBe(false);
        expect(iPeriode(new Date(2026, 11, 1), jul)).toBe(true);
        expect(iPeriode(new Date(2026, 11, 31), jul)).toBe(true);
        expect(iPeriode(new Date(2027, 0, 7), jul)).toBe(true);
        expect(iPeriode(new Date(2027, 0, 8), jul)).toBe(false);
    });

    it('håndterer periode innenfor ett år', () => {
        const mai = { fra: [5, 17], til: [5, 17] } as typeof jul;
        expect(iPeriode(new Date(2027, 4, 17), mai)).toBe(true);
        expect(iPeriode(new Date(2027, 4, 18), mai)).toBe(false);
    });
});

describe('velgTema', () => {
    const a: Tema = { id: 'a', navn: 'A', erAktiv: () => false, Komponent: () => null };
    const b: Tema = { id: 'b', navn: 'B', erAktiv: () => true, Komponent: () => null };
    const idag = new Date();

    it('velger første aktive tema', () => {
        expect(velgTema([a, b], idag, '')).toBe(b);
    });

    it('lar ?tema=<id> tvinge fram et tema', () => {
        expect(velgTema([a, b], idag, '?tema=a')).toBe(a);
    });

    it('slår av med ?tema=av', () => {
        expect(velgTema([a, b], idag, '?tema=av')).toBeNull();
    });

    it('ignorerer ukjent tema', () => {
        expect(velgTema([a, b], idag, '?tema=x')).toBe(b);
    });
});
