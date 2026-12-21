import { describe, expect, it } from 'vitest';
import * as indeks from './main';

describe('språk fra @sb1/indeks-react', () => {
    it('eksporterer det appen trenger for egne tekster', () => {
        for (const name of [
            'createTexts',
            'useLocale',
            'LocaleProvider',
            'resolveLocale',
            'normalizeLocale',
            'intlLocale',
        ]) {
            expect(typeof indeks[name as keyof typeof indeks], name).toBe('function');
        }
    });
});
