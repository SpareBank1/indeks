/**
 * Formatering ved visning: kontonummer, beløp, tall, telefonnummer,
 * organisasjonsnummer, fødselsnummer og dato i tabeller, kort og tekst.
 *
 * VIKTIG: Denne fila er en bevisst kopi av indeks-web (lib/formatters/index.ts)
 * og holdes i synk via formatters.sync.test.ts. Endre begge. React importerer
 * ikke web i library-kode, se cn.ts for samme mønster.
 *
 * Funksjonene kaster aldri. En verdi de ikke kjenner igjen, returneres som
 * tekst, så én rar verdi ikke knekker en tabell.
 */

export type FormatLocale = 'nb' | 'nn' | 'en';

/** Hindrer at et tall deles over to linjer. Input bruker vanlig mellomrom. */
const NBSP = '\u00A0';

/**
 * Grupperingen for nummer med fast lengde. `0` er et siffer, mellomrom er
 * skilletegn. TextField bruker de samme mønstrene for `format="…"`.
 */
export const FORMAT_PATTERNS = {
    account: '0000 00 00000',
    phone: '000 00 000',
    orgnr: '000 000 000',
    ssn: '000000 00000',
} as const;

const INTL_LOCALE: Record<FormatLocale, string> = { nb: 'nb-NO', nn: 'nn-NO', en: 'en-GB' };

function asText(value: unknown): string {
    return value === null || value === undefined ? '' : String(value);
}

// Grupperer bare når verdien har nøyaktig like mange siffer som mønsteret.
// Mellomrom og punktum i input godtas, så «1234.56.78903» også formateres.
function groupDigits(value: unknown, pattern: string): string {
    const text = asText(value);
    const digits = text.replace(/[\s.]/g, '');
    const slots = [...pattern].filter((c) => c === '0').length;
    if (!/^\d+$/.test(digits) || digits.length !== slots) return text;

    let out = '';
    let i = 0;
    for (const char of pattern) {
        out += char === '0' ? digits[i++] : NBSP;
    }
    return out;
}

/** `12345678903` → `1234 56 78903`. Annet enn 11 siffer returneres uendret. */
export function formatAccountNumber(value: string | null | undefined): string {
    return groupDigits(value, FORMAT_PATTERNS.account);
}

/** `12345678` → `123 45 678`. Annet enn 8 siffer returneres uendret. */
export function formatPhone(value: string | null | undefined): string {
    return groupDigits(value, FORMAT_PATTERNS.phone);
}

/** `123456789` → `123 456 789`. Annet enn 9 siffer returneres uendret. */
export function formatOrgnr(value: string | null | undefined): string {
    return groupDigits(value, FORMAT_PATTERNS.orgnr);
}

/** `01017012345` → `010170 12345`. Annet enn 11 siffer returneres uendret. */
export function formatSsn(value: string | null | undefined): string {
    return groupDigits(value, FORMAT_PATTERNS.ssn);
}

// Godtar tall og tekst som «1234,5», «1 234.5» og «-1234». Gir null for alt
// annet, også tom tekst.
function toNumber(value: unknown): number | null {
    if (typeof value === 'number') return Number.isFinite(value) ? value : null;
    if (typeof value !== 'string') return null;
    const cleaned = value.replace(/\s/g, '').replace('\u2212', '-').replace(',', '.');
    if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
    return Number(cleaned);
}

export interface FormatNumberOptions {
    /** Fast antall desimaler. Utelatt: så mange desimaler verdien har. */
    decimals?: number;
    /** Standard `nb`. */
    locale?: FormatLocale;
}

/** `1234567.8` → `1 234 567,8`. Ugyldig verdi returneres som tekst. */
export function formatNumber(value: number | string | null | undefined, options: FormatNumberOptions = {}): string {
    const number = toNumber(value);
    if (number === null) return asText(value);
    const { decimals, locale = 'nb' } = options;
    return new Intl.NumberFormat(INTL_LOCALE[locale], {
        minimumFractionDigits: decimals ?? 0,
        maximumFractionDigits: decimals ?? 20,
    }).format(number);
}

export interface FormatAmountOptions {
    /** Enheten. Standard `kr`. Tom streng gir beløpet uten enhet. */
    unit?: string;
    /**
     * Standard `suffix`: `1 500 kr`. `prefix` gir `€ 1 500`. BM og PM kan
     * trenge ulik plassering, derfor kan den overstyres.
     */
    unitPosition?: 'prefix' | 'suffix';
    /** Fast antall desimaler. Utelatt: ingen for hele kroner, ellers 2. */
    decimals?: number;
    /** Standard `nb`. */
    locale?: FormatLocale;
}

/** `1500` → `1 500 kr`, `1234.5` → `1 234,50 kr`. Ugyldig verdi returneres som tekst. */
export function formatAmount(value: number | string | null | undefined, options: FormatAmountOptions = {}): string {
    const number = toNumber(value);
    if (number === null) return asText(value);
    const { unit = 'kr', unitPosition = 'suffix', locale = 'nb' } = options;
    const decimals = options.decimals ?? (Number.isInteger(number) ? 0 : 2);
    const amount = formatNumber(number, { decimals, locale });
    if (!unit) return amount;
    return unitPosition === 'prefix' ? `${unit}${NBSP}${amount}` : `${amount}${NBSP}${unit}`;
}

/**
 * `Date`, tidsstempel eller ISO-dato → `dd.mm.åååå`. En ISO-dato uten klokkeslett
 * (`2026-12-24`) leses som lokal dato, så den ikke flytter seg en dag i andre
 * tidssoner. Ugyldig verdi returneres som tekst.
 */
export function formatDate(value: Date | number | string | null | undefined): string {
    if (typeof value === 'string') {
        const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
        if (iso) return `${iso[3]}.${iso[2]}.${iso[1]}`;
    }
    if (value === null || value === undefined || value === '') return '';
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return asText(value);
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    return `${dd}.${mm}.${date.getFullYear()}`;
}
