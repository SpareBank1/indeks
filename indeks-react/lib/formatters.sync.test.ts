import * as react from './formatters';
import * as web from '@sb1/indeks-web/formatters';
import { describeInSync } from './test-utils/sync';

// Formatterne dupliseres bevisst i indeks-react og indeks-web. Samme sett med
// verdier kjøres gjennom begge, og resultatet må være likt.
type Formatters = typeof react;

const run = (f: Formatters) => ({
    patterns: f.FORMAT_PATTERNS,
    account: ['12345678903', '1234.56.78903', '1234 56 78903', '123', 'NO9386011117947', '', null, undefined].map((v) =>
        f.formatAccountNumber(v),
    ),
    phone: ['12345678', '+4712345678', ''].map((v) => f.formatPhone(v)),
    orgnr: ['123456789', '12345678'].map((v) => f.formatOrgnr(v)),
    ssn: ['01017012345', '0101701234'].map((v) => f.formatSsn(v)),
    number: [
        f.formatNumber(1234567),
        f.formatNumber(1234.5),
        f.formatNumber(1234.567, { decimals: 2 }),
        f.formatNumber('1 234,5'),
        f.formatNumber('-1234'),
        f.formatNumber(1234.5, { locale: 'en' }),
        f.formatNumber(1234.5, { locale: 'nn' }),
        f.formatNumber('abc'),
        f.formatNumber(null),
        f.formatNumber(Number.NaN),
    ],
    amount: [
        f.formatAmount(1500),
        f.formatAmount(1234.5),
        f.formatAmount(1234, { decimals: 2 }),
        f.formatAmount(-1500),
        f.formatAmount(1500, { unit: '€', unitPosition: 'prefix' }),
        f.formatAmount(1500, { unit: '' }),
        f.formatAmount(1500, { locale: 'en' }),
        f.formatAmount('ukjent'),
        f.formatAmount(undefined),
    ],
    date: [new Date(2026, 11, 24), new Date(2026, 0, 5).getTime(), '2026-12-24', '2026-12-24T10:00:00', 'i morgen', '', null].map((v) =>
        f.formatDate(v),
    ),
});

describeInSync('formatters', run(react), run(web as Formatters));
