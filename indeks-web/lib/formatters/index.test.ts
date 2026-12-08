import { describe, expect, it } from 'vitest';
import { resolveFormat } from '../components/field/formats';
import {
    formatAccountNumber,
    formatAmount,
    formatDate,
    formatNumber,
    formatOrgnr,
    formatPhone,
    formatSsn,
} from './index';

// Testene skriver vanlig mellomrom og vanlig minus for lesbarhet. Formatterne gir
// hardt mellomrom (U+00A0) og minus (U+2212), så de normaliseres før sammenligning.
const plain = (text: string) => text.replace(/\u00A0|\u202F/g, ' ').replace(/\u2212/g, '-');

describe('formatAccountNumber', () => {
    it('grupperer 11 siffer', () => {
        expect(plain(formatAccountNumber('12345678903'))).toBe('1234 56 78903');
    });

    it('bruker hardt mellomrom, så nummeret ikke deles over to linjer', () => {
        expect(formatAccountNumber('12345678903')).toBe('1234\u00A056\u00A078903');
    });

    it('formaterer også et nummer som har mellomrom eller punktum fra før', () => {
        expect(plain(formatAccountNumber('1234.56.78903'))).toBe('1234 56 78903');
        expect(plain(formatAccountNumber('1234 56 78903'))).toBe('1234 56 78903');
    });

    it('returnerer annen lengde og annet innhold uendret', () => {
        expect(formatAccountNumber('1234567890')).toBe('1234567890');
        expect(formatAccountNumber('NO9386011117947')).toBe('NO9386011117947');
        expect(formatAccountNumber('')).toBe('');
        expect(formatAccountNumber(null)).toBe('');
        expect(formatAccountNumber(undefined)).toBe('');
    });

    it('grupperer likt som TextField med format="account"', () => {
        const field = resolveFormat('account')!;
        expect(plain(formatAccountNumber('12345678903'))).toBe(field.format('12345678903'));
    });
});

describe('formatPhone, formatOrgnr og formatSsn', () => {
    it('grupperer etter samme mønster som TextField', () => {
        expect(plain(formatPhone('12345678'))).toBe(resolveFormat('phone')!.format('12345678'));
        expect(plain(formatOrgnr('123456789'))).toBe(resolveFormat('orgnr')!.format('123456789'));
        expect(plain(formatSsn('01017012345'))).toBe(resolveFormat('ssn')!.format('01017012345'));
    });

    it('returnerer feil lengde uendret', () => {
        expect(formatPhone('+4712345678')).toBe('+4712345678');
        expect(formatOrgnr('12345678')).toBe('12345678');
        expect(formatSsn('0101701234')).toBe('0101701234');
    });
});

describe('formatNumber', () => {
    it('setter tusenskille og beholder desimalene verdien har', () => {
        expect(plain(formatNumber(1234567))).toBe('1 234 567');
        expect(plain(formatNumber(1234.5))).toBe('1 234,5');
    });

    it('runder til fast antall desimaler', () => {
        expect(plain(formatNumber(1234.567, { decimals: 2 }))).toBe('1 234,57');
        expect(plain(formatNumber(1234, { decimals: 2 }))).toBe('1 234,00');
    });

    it('godtar tall som tekst', () => {
        expect(plain(formatNumber('1234,5'))).toBe('1 234,5');
        expect(plain(formatNumber('1 234.5'))).toBe('1 234,5');
        expect(plain(formatNumber('-1234'))).toBe('-1 234');
    });

    it('følger locale', () => {
        expect(formatNumber(1234.5, { locale: 'en' })).toBe('1,234.5');
        expect(plain(formatNumber(1234.5, { locale: 'nn' }))).toBe('1 234,5');
    });

    it('returnerer ugyldig verdi som tekst', () => {
        expect(formatNumber('abc')).toBe('abc');
        expect(formatNumber('')).toBe('');
        expect(formatNumber(null)).toBe('');
        expect(formatNumber(Number.NaN)).toBe('NaN');
    });
});

describe('formatAmount', () => {
    it('skriver beløpet først og kr etter', () => {
        expect(plain(formatAmount(1500))).toBe('1 500 kr');
    });

    it('viser ingen desimaler for hele kroner og to ellers', () => {
        expect(plain(formatAmount(1234.5))).toBe('1 234,50 kr');
        expect(plain(formatAmount(1234))).toBe('1 234 kr');
    });

    it('kan tvinge desimaler', () => {
        expect(plain(formatAmount(1234, { decimals: 2 }))).toBe('1 234,00 kr');
    });

    it('viser negative beløp med minustegn', () => {
        expect(plain(formatAmount(-1500))).toBe('-1 500 kr');
    });

    it('kan bytte enhet og plassering, eller droppe enheten', () => {
        expect(plain(formatAmount(1500, { unit: '€', unitPosition: 'prefix' }))).toBe('€ 1 500');
        expect(plain(formatAmount(1500, { unit: 'NOK' }))).toBe('1 500 NOK');
        expect(plain(formatAmount(1500, { unit: '' }))).toBe('1 500');
    });

    it('har hardt mellomrom mellom beløp og enhet', () => {
        expect(formatAmount(1, { unit: 'kr' })).toBe('1\u00A0kr');
    });

    it('returnerer ugyldig verdi som tekst', () => {
        expect(formatAmount('ukjent')).toBe('ukjent');
        expect(formatAmount(undefined)).toBe('');
    });
});

describe('formatDate', () => {
    it('formaterer Date og tidsstempel som dd.mm.åååå', () => {
        expect(formatDate(new Date(2026, 11, 24))).toBe('24.12.2026');
        expect(formatDate(new Date(2026, 0, 5).getTime())).toBe('05.01.2026');
    });

    it('leser en ISO-dato som lokal dato, uten å flytte den en dag', () => {
        expect(formatDate('2026-12-24')).toBe('24.12.2026');
    });

    it('returnerer ugyldig verdi som tekst', () => {
        expect(formatDate('i morgen')).toBe('i morgen');
        expect(formatDate('')).toBe('');
        expect(formatDate(null)).toBe('');
    });
});
