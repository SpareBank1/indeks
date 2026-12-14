/**
 * IxCalendar — månedsvisning der brukeren velger én dato.
 *
 * DOM-generator: forfatteren skriver bare `<ix-calendar>` med attributter. Web
 * componenten lager hodet (forrige/neste og måned/år-`<select>`) og en tabell
 * med én `<button>` per dag, og under den en «I dag»-knapp som velger dagens dato.
 *
 * Tabell med knapper, ikke `role="grid"`. Skjermlesere leser knapper i tabell
 * stabilt, mens grid-mønsteret krever at de bytter modus. Samme valg som
 * u-elements og Digdir. Bare den fokuserte dagen har `tabindex="0"`, så rutenettet
 * er ett tabstopp, og piltastene flytter fokus.
 *
 * - `value`, `min`, `max`: ISO-datoer (`åååå-mm-dd`).
 * - `data-disabled-dates`: kommaseparerte ISO-datoer som ikke kan velges. De kan
 *   fortsatt få fokus, så tastaturet kan gå forbi dem.
 * - Språk: `lang` på kalenderen eller nærmeste forelder, ellers bokmål.
 *   Knapp- og listenavn er innebygde per språk, og `data-prev-label`,
 *   `data-next-label`, `data-month-label`, `data-year-label` og `data-today-label` overstyrer dem.
 *   Måneds- og dagsnavn hentes fra `Intl` på samme språk.
 *
 * Valg setter `value` og sender `change` med `detail.value`. `change` fra de
 * indre listene stoppes før den når host-elementet, så konsumenten bare ser
 * kalenderens egen.
 */

import { localizedText, resolveLocale, type Translations } from '../../utils/locale.js';

type TextKey = 'prev' | 'next' | 'month' | 'year' | 'today';

const TEXTS: Translations<TextKey> = {
    nb: { prev: 'Forrige måned', next: 'Neste måned', month: 'Måned', year: 'År', today: 'I dag' },
    nn: { prev: 'Førre månad', next: 'Neste månad', month: 'Månad', year: 'År', today: 'I dag' },
    en: { prev: 'Previous month', next: 'Next month', month: 'Month', year: 'Year', today: 'Today' },
};

interface Ymd {
    y: number;
    m: number;
    d: number;
}

const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Uka starter på mandag. Indeks brukes i Norge, og alle tre språkene følger norsk kalender. */
const WEEKDAY_OFFSET = 1;

/** Uten `min`/`max`: 100 år bakover, så fødselsdatoer går, og 10 år fram. */
const YEARS_BACK = 100;
const YEARS_FORWARD = 10;

function parseIso(value: string | null): Ymd | null {
    const match = value ? ISO_PATTERN.exec(value.trim()) : null;
    if (!match) return null;
    const y = Number(match[1]);
    const m = Number(match[2]);
    const d = Number(match[3]);
    if (m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) return null;
    return { y, m, d };
}

function toIso({ y, m, d }: Ymd): string {
    return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function daysInMonth(y: number, m: number): number {
    return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

// UTC hele veien, så sommertid aldri flytter en dag.
function toUtc({ y, m, d }: Ymd): Date {
    return new Date(Date.UTC(y, m - 1, d));
}

function fromUtc(date: Date): Ymd {
    return { y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate() };
}

function addDays(date: Ymd, days: number): Ymd {
    return fromUtc(new Date(Date.UTC(date.y, date.m - 1, date.d + days)));
}

/** Samme dag i en annen måned, eller siste dag hvis måneden er kortere (31. jan + 1 → 28. feb). */
function withMonth(date: Ymd, y: number, m: number): Ymd {
    const normalized = fromUtc(new Date(Date.UTC(y, m - 1, 1)));
    return { ...normalized, d: Math.min(date.d, daysInMonth(normalized.y, normalized.m)) };
}

function compare(a: Ymd, b: Ymd): number {
    return a.y - b.y || a.m - b.m || a.d - b.d;
}

function today(): Ymd {
    const now = new Date();
    return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
}

/**
 * Språket `Intl` skal formatere måneds- og dagsnavn på. Det følger tekstene, så
 * `lang="sv"` gir bokmål overalt. Engelsk beholder hele `lang`-verdien, så
 * `en-GB` og `en-US` får hver sin formatering.
 */
function intlLocale(element: Element): string {
    const locale = resolveLocale(element);
    if (locale === 'nb') return 'nb-NO';
    if (locale === 'nn') return 'nn-NO';
    const lang = element.closest('[lang]')?.getAttribute('lang')?.replace('_', '-') ?? '';
    try {
        return Intl.getCanonicalLocales(lang)[0] ?? 'en-GB';
    } catch {
        return 'en-GB';
    }
}

function capitalize(text: string): string {
    return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

export class IxCalendar extends HTMLElement {
    // Genererte delelementer, cachet så en remount gjenbruker strukturen.
    private _prev: HTMLButtonElement | null = null;
    private _next: HTMLButtonElement | null = null;
    private _month: HTMLSelectElement | null = null;
    private _year: HTMLSelectElement | null = null;
    private _caption: HTMLTableCaptionElement | null = null;
    private _weekdays: HTMLTableRowElement | null = null;
    private _body: HTMLTableSectionElement | null = null;
    private _live: HTMLDivElement | null = null;
    private _today: HTMLButtonElement | null = null;

    /** Datoen som har tabstoppet, og som bestemmer hvilken måned som vises. */
    private _focused: Ymd = today();

    private _onClick = (event: MouseEvent): void => this._handleClick(event);
    private _onKeydown = (event: KeyboardEvent): void => this._handleKeydown(event);
    private _onSelectChange = (event: Event): void => this._handleSelectChange(event);

    static get observedAttributes(): string[] {
        return [
            'value',
            'min',
            'max',
            'lang',
            'data-disabled-dates',
            'data-prev-label',
            'data-next-label',
            'data-month-label',
            'data-year-label',
            'data-today-label',
        ];
    }

    get value(): string {
        const parsed = parseIso(this.getAttribute('value'));
        return parsed ? toIso(parsed) : '';
    }

    set value(next: string) {
        if (next) this.setAttribute('value', next);
        else this.removeAttribute('value');
    }

    connectedCallback(): void {
        this._ensureStructure();
        this._focused = this._clamp(parseIso(this.getAttribute('value')) ?? today());
        this.addEventListener('click', this._onClick);
        this.addEventListener('keydown', this._onKeydown);
        this._month!.addEventListener('change', this._onSelectChange);
        this._year!.addEventListener('change', this._onSelectChange);
        this._render();
    }

    disconnectedCallback(): void {
        this.removeEventListener('click', this._onClick);
        this.removeEventListener('keydown', this._onKeydown);
        this._month?.removeEventListener('change', this._onSelectChange);
        this._year?.removeEventListener('change', this._onSelectChange);
    }

    attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
        if (!this.isConnected || oldValue === newValue) return;
        if (name === 'value') {
            const parsed = parseIso(newValue);
            if (parsed) this._focused = this._clamp(parsed);
        }
        if (name === 'min' || name === 'max') this._focused = this._clamp(this._focused);
        this._render();
    }

    /** Fokuserer dagen med tabstoppet: valgt dato, ellers i dag, innenfor min/max. */
    override focus(options?: FocusOptions): void {
        this._body?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus(options);
    }

    private _ensureStructure(): void {
        if (this._body) return;

        const header = document.createElement('div');
        header.className = 'ix-calendar__header';

        this._prev = this._createNavButton('ix-calendar__prev');
        this._next = this._createNavButton('ix-calendar__next');
        this._month = this._createSelect('ix-calendar__month');
        this._year = this._createSelect('ix-calendar__year');
        header.append(this._prev, this._month.parentElement!, this._year.parentElement!, this._next);

        const table = document.createElement('table');
        this._caption = document.createElement('caption');
        this._caption.className = 'ix-sr-only';
        const head = document.createElement('thead');
        this._weekdays = document.createElement('tr');
        head.append(this._weekdays);
        this._body = document.createElement('tbody');
        table.append(this._caption, head, this._body);

        // Egen live-region, fordi månedsbytte med forrige/neste ellers ikke leses opp.
        // Fokus blir stående på knappen.
        this._live = document.createElement('div');
        this._live.className = 'ix-sr-only';
        this._live.setAttribute('aria-live', 'polite');

        const footer = document.createElement('div');
        footer.className = 'ix-calendar__footer';
        this._today = document.createElement('button');
        this._today.type = 'button';
        footer.append(this._today);

        this.append(header, table, footer, this._live);
    }

    private _createNavButton(className: string): HTMLButtonElement {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = className;
        return button;
    }

    private _createSelect(className: string): HTMLSelectElement {
        const wrapper = document.createElement('div');
        wrapper.className = `ix-select-wrapper ${className}`;
        const select = document.createElement('select');
        select.className = 'ix-select';
        wrapper.append(select);
        return select;
    }

    private _min(): Ymd | null {
        return parseIso(this.getAttribute('min'));
    }

    private _max(): Ymd | null {
        return parseIso(this.getAttribute('max'));
    }

    private _disabledDates(): Set<string> {
        const raw = this.getAttribute('data-disabled-dates') ?? '';
        const dates = raw
            .split(',')
            .map((part) => parseIso(part))
            .filter((date): date is Ymd => date !== null)
            .map(toIso);
        return new Set(dates);
    }

    private _clamp(date: Ymd): Ymd {
        const min = this._min();
        const max = this._max();
        if (min && compare(date, min) < 0) return min;
        if (max && compare(date, max) > 0) return max;
        return date;
    }

    private _isOutOfRange(date: Ymd): boolean {
        const min = this._min();
        const max = this._max();
        return Boolean((min && compare(date, min) < 0) || (max && compare(date, max) > 0));
    }

    private _render(): void {
        if (!this._body) return;
        const locale = intlLocale(this);
        const { y, m } = this._focused;
        const monthTitle = capitalize(
            new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(toUtc({ y, m, d: 1 })),
        );

        this._caption!.textContent = monthTitle;
        this._renderHeader(locale);
        this._renderWeekdays(locale);
        this._renderDays(locale);
        this._renderToday();
    }

    private _renderToday(): void {
        const now = today();
        const unavailable = this._disabledDates().has(toIso(now)) || this._isOutOfRange(now);
        this._today!.textContent = localizedText(this, 'data-today-label', TEXTS, 'today');
        this._today!.setAttribute('aria-disabled', String(unavailable));
    }

    private _renderHeader(locale: string): void {
        const { y, m } = this._focused;
        const min = this._min();
        const max = this._max();

        this._prev!.setAttribute('aria-label', localizedText(this, 'data-prev-label', TEXTS, 'prev'));
        this._next!.setAttribute('aria-label', localizedText(this, 'data-next-label', TEXTS, 'next'));
        this._month!.setAttribute('aria-label', localizedText(this, 'data-month-label', TEXTS, 'month'));
        this._year!.setAttribute('aria-label', localizedText(this, 'data-year-label', TEXTS, 'year'));

        const lastOfPrevMonth = withMonth({ y, m, d: 31 }, y, m - 1);
        const firstOfNextMonth = withMonth({ y, m, d: 1 }, y, m + 1);
        this._prev!.setAttribute('aria-disabled', String(Boolean(min && compare(lastOfPrevMonth, min) < 0)));
        this._next!.setAttribute('aria-disabled', String(Boolean(max && compare(firstOfNextMonth, max) > 0)));

        const monthName = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' });
        const months = Array.from({ length: 12 }, (_, index) => {
            const option = document.createElement('option');
            option.value = String(index + 1);
            option.textContent = capitalize(monthName.format(toUtc({ y: 2000, m: index + 1, d: 1 })));
            const lastDay = { y, m: index + 1, d: daysInMonth(y, index + 1) };
            const firstDay = { y, m: index + 1, d: 1 };
            option.disabled = Boolean((min && compare(lastDay, min) < 0) || (max && compare(firstDay, max) > 0));
            return option;
        });
        this._month!.replaceChildren(...months);
        this._month!.value = String(m);

        const current = today().y;
        const from = Math.min(min?.y ?? current - YEARS_BACK, y);
        const to = Math.max(max?.y ?? current + YEARS_FORWARD, y);
        const years = Array.from({ length: to - from + 1 }, (_, index) => {
            const option = document.createElement('option');
            option.value = String(from + index);
            option.textContent = String(from + index);
            return option;
        });
        this._year!.replaceChildren(...years);
        this._year!.value = String(y);
    }

    private _renderWeekdays(locale: string): void {
        const short = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
        const long = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });
        // 2024-01-01 er en mandag.
        const cells = Array.from({ length: 7 }, (_, index) => {
            const date = toUtc({ y: 2024, m: 1, d: 1 + index });
            const th = document.createElement('th');
            th.scope = 'col';
            th.abbr = long.format(date);
            th.textContent = capitalize(short.format(date).replace(/\.$/, ''));
            return th;
        });
        this._weekdays!.replaceChildren(...cells);
    }

    private _renderDays(locale: string): void {
        const body = this._body!;
        const hadFocus = body.contains(document.activeElement);
        const { y, m } = this._focused;
        const value = this.value;
        const todayIso = toIso(today());
        const disabled = this._disabledDates();
        const label = new Intl.DateTimeFormat(locale, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            timeZone: 'UTC',
        });

        const firstWeekday = (toUtc({ y, m, d: 1 }).getUTCDay() - WEEKDAY_OFFSET + 7) % 7;
        const total = daysInMonth(y, m);
        const rows: HTMLTableRowElement[] = [];
        let row = document.createElement('tr');
        for (let i = 0; i < firstWeekday; i++) row.append(document.createElement('td'));

        for (let d = 1; d <= total; d++) {
            const date = { y, m, d };
            const iso = toIso(date);
            const button = document.createElement('button');
            button.type = 'button';
            button.dataset.date = iso;
            button.textContent = String(d);
            button.setAttribute('aria-label', label.format(toUtc(date)));
            button.setAttribute('aria-pressed', String(iso === value));
            if (iso === todayIso) button.setAttribute('aria-current', 'date');
            if (disabled.has(iso) || this._isOutOfRange(date)) button.setAttribute('aria-disabled', 'true');
            button.tabIndex = d === this._focused.d ? 0 : -1;

            const cell = document.createElement('td');
            cell.append(button);
            row.append(cell);
            if (row.children.length === 7) {
                rows.push(row);
                row = document.createElement('tr');
            }
        }
        if (row.children.length > 0) {
            while (row.children.length < 7) row.append(document.createElement('td'));
            rows.push(row);
        }
        body.replaceChildren(...rows);

        if (hadFocus) this.focus();
    }

    private _moveTo(date: Ymd, announce = false): void {
        const previousMonth = `${this._focused.y}-${this._focused.m}`;
        this._focused = this._clamp(date);
        this._render();
        if (announce && previousMonth !== `${this._focused.y}-${this._focused.m}`) {
            this._live!.textContent = this._caption!.textContent;
        }
    }

    private _handleClick(event: MouseEvent): void {
        const target = event.target as HTMLElement;
        const nav = target.closest('.ix-calendar__prev, .ix-calendar__next');
        if (nav) {
            if (nav.getAttribute('aria-disabled') === 'true') return;
            const step = nav === this._prev ? -1 : 1;
            this._moveTo(withMonth(this._focused, this._focused.y, this._focused.m + step), true);
            return;
        }

        if (this._today && target.closest('button') === this._today) {
            if (this._today.getAttribute('aria-disabled') !== 'true') this._select(toIso(today()));
            return;
        }

        const day = target.closest<HTMLButtonElement>('button[data-date]');
        if (!day || !this._body?.contains(day) || day.getAttribute('aria-disabled') === 'true') return;
        this._select(day.dataset.date!);
    }

    private _select(iso: string): void {
        this._focused = parseIso(iso)!;
        // Samme verdi gir ingen attributeChangedCallback, men fokusdagen kan ha flyttet seg.
        if (this.getAttribute('value') === iso) this._render();
        else this.setAttribute('value', iso);
        this.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: iso } }));
    }

    private _handleKeydown(event: KeyboardEvent): void {
        const day = (event.target as HTMLElement).closest('button[data-date]');
        if (!day || !this._body?.contains(day)) return;

        const current = this._focused;
        const weekday = (toUtc(current).getUTCDay() - WEEKDAY_OFFSET + 7) % 7;
        const moves: Record<string, () => Ymd> = {
            ArrowLeft: () => addDays(current, -1),
            ArrowRight: () => addDays(current, 1),
            ArrowUp: () => addDays(current, -7),
            ArrowDown: () => addDays(current, 7),
            Home: () => addDays(current, -weekday),
            End: () => addDays(current, 6 - weekday),
            PageUp: () => withMonth(current, current.y - (event.shiftKey ? 1 : 0), current.m - (event.shiftKey ? 0 : 1)),
            PageDown: () => withMonth(current, current.y + (event.shiftKey ? 1 : 0), current.m + (event.shiftKey ? 0 : 1)),
        };
        const move = moves[event.key];
        if (!move) return;
        event.preventDefault();
        this._moveTo(move());
    }

    private _handleSelectChange(event: Event): void {
        // Stoppes på lista, før den når host-elementet, så den ikke forveksles med kalenderens egen change.
        event.stopPropagation();
        const y = Number(this._year!.value);
        const m = Number(this._month!.value);
        this._moveTo(withMonth(this._focused, y, m));
    }
}
