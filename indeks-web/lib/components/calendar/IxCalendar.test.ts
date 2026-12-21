import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IxCalendar } from './IxCalendar';

if (!customElements.get('ix-calendar')) {
    customElements.define('ix-calendar', IxCalendar);
}

const LABELS =
    'data-prev-label="Forrige måned" data-next-label="Neste måned" data-month-label="Måned" data-year-label="År"';

function mount(attributes = '', lang = 'nb-NO'): IxCalendar {
    const wrapper = document.createElement('div');
    wrapper.lang = lang;
    wrapper.innerHTML = `<ix-calendar ${LABELS} ${attributes}></ix-calendar>`;
    document.body.appendChild(wrapper);
    return wrapper.querySelector('ix-calendar')!;
}

function day(el: IxCalendar, iso: string): HTMLButtonElement {
    return el.querySelector<HTMLButtonElement>(`button[data-date="${iso}"]`)!;
}

function focusedDay(el: IxCalendar): HTMLButtonElement {
    return el.querySelector<HTMLButtonElement>('tbody button[tabindex="0"]')!;
}

function press(target: HTMLElement, key: string, shiftKey = false): void {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true }));
}

function chooseOption(select: HTMLSelectElement, value: string): void {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
}

beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 7, 12));
});

afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
});

describe('IxCalendar', () => {
    describe('struktur', () => {
        it('lager hode, tabell og live-region', () => {
            const el = mount();
            expect(el.querySelector('.ix-calendar__prev')).not.toBeNull();
            expect(el.querySelector('.ix-calendar__next')).not.toBeNull();
            expect(el.querySelector('.ix-calendar__month select')).not.toBeNull();
            expect(el.querySelector('.ix-calendar__year select')).not.toBeNull();
            expect(el.querySelector('table caption')?.textContent).toBe('Desember 2026');
            expect(el.querySelector('[aria-live="polite"]')).not.toBeNull();
        });

        it('viser måneden med i dag når value mangler', () => {
            const el = mount();
            expect(el.querySelectorAll('tbody button')).toHaveLength(31);
            expect(focusedDay(el).dataset.date).toBe('2026-12-07');
        });

        it('starter uka på mandag og fyller med tomme celler', () => {
            const el = mount('value="2026-12-15"');
            const firstRow = el.querySelector('tbody tr')!;
            // 1. desember 2026 er en tirsdag.
            expect(firstRow.children[0].querySelector('button')).toBeNull();
            expect(firstRow.children[1].querySelector('button')?.dataset.date).toBe('2026-12-01');
        });

        it('henter ukedager fra Intl, kort uten punktum og fullt i abbr', () => {
            const el = mount();
            const first = el.querySelector('thead th')!;
            expect(first.textContent).toBe('Man');
            expect(first.getAttribute('abbr')).toBe('mandag');
            expect(first.getAttribute('scope')).toBe('col');
        });

        it('følger språket fra nærmeste lang', () => {
            const el = mount('', 'en-GB');
            expect(el.querySelector('table caption')?.textContent).toBe('December 2026');
            expect(el.querySelector('thead th')?.textContent).toBe('Mon');
        });

        it('gjenbruker strukturen ved remount', () => {
            const el = mount();
            const parent = el.parentElement!;
            el.remove();
            parent.append(el);
            expect(el.querySelectorAll('.ix-calendar__header')).toHaveLength(1);
            expect(el.querySelectorAll('table')).toHaveLength(1);
        });
    });

    describe('ARIA', () => {
        it('gir dagene fullt navn, valgt dato aria-pressed og i dag aria-current', () => {
            const el = mount('value="2026-12-15"');
            expect(day(el, '2026-12-15').getAttribute('aria-label')).toBe('tirsdag 15. desember 2026');
            expect(day(el, '2026-12-15').getAttribute('aria-pressed')).toBe('true');
            expect(day(el, '2026-12-14').getAttribute('aria-pressed')).toBe('false');
            expect(day(el, '2026-12-07').getAttribute('aria-current')).toBe('date');
            expect(day(el, '2026-12-08').hasAttribute('aria-current')).toBe(false);
        });

        it('har bare ett tabstopp i rutenettet', () => {
            const el = mount('value="2026-12-15"');
            const stops = el.querySelectorAll('tbody button[tabindex="0"]');
            expect(stops).toHaveLength(1);
            expect((stops[0] as HTMLButtonElement).dataset.date).toBe('2026-12-15');
        });

        it('setter etikettene fra attributtene', () => {
            const el = mount();
            expect(el.querySelector('.ix-calendar__prev')?.getAttribute('aria-label')).toBe('Forrige måned');
            expect(el.querySelector('.ix-calendar__next')?.getAttribute('aria-label')).toBe('Neste måned');
            expect(el.querySelector('.ix-calendar__month select')?.getAttribute('aria-label')).toBe('Måned');
            expect(el.querySelector('.ix-calendar__year select')?.getAttribute('aria-label')).toBe('År');
        });

        it('har innebygde etiketter på bokmål når ingenting er satt', () => {
            const wrapper = document.createElement('div');
            wrapper.innerHTML = '<ix-calendar></ix-calendar>';
            document.body.append(wrapper);
            const el = wrapper.querySelector('ix-calendar')!;
            expect(el.querySelector('.ix-calendar__prev')?.getAttribute('aria-label')).toBe('Forrige måned');
            expect(el.querySelector('.ix-calendar__year select')?.getAttribute('aria-label')).toBe('År');
        });
    });

    describe('språk', () => {
        function mountBare(html: string): IxCalendar {
            const wrapper = document.createElement('div');
            wrapper.innerHTML = html;
            document.body.append(wrapper);
            return wrapper.querySelector('ix-calendar')!;
        }

        it('bruker nynorsk fra nærmeste lang', () => {
            const el = mountBare('<div lang="nn-NO"><ix-calendar></ix-calendar></div>');
            expect(el.querySelector('.ix-calendar__prev')?.getAttribute('aria-label')).toBe('Førre månad');
            expect(el.querySelector('.ix-calendar__month select')?.getAttribute('aria-label')).toBe('Månad');
        });

        it('lang på kalenderen vinner over lang lenger opp, også for måneds- og dagsnavn', () => {
            const el = mountBare('<div lang="nb-NO"><ix-calendar lang="en-GB"></ix-calendar></div>');
            expect(el.querySelector('.ix-calendar__next')?.getAttribute('aria-label')).toBe('Next month');
            expect(el.querySelector('table caption')?.textContent).toBe('December 2026');
        });

        it('gir Intl hele den engelske lang-verdien', () => {
            const gb = mountBare('<ix-calendar lang="en-GB" value="2026-12-07"></ix-calendar>');
            const us = mountBare('<ix-calendar lang="en-US" value="2026-12-07"></ix-calendar>');
            expect(day(gb, '2026-12-07').getAttribute('aria-label')).toContain('7 December 2026');
            expect(day(us, '2026-12-07').getAttribute('aria-label')).toContain('December 7, 2026');
        });

        it('bruker bokmål også i Intl når lang er et annet språk', () => {
            const el = mountBare('<ix-calendar lang="sv-SE"></ix-calendar>');
            expect(el.querySelector('table caption')?.textContent).toBe('Desember 2026');
        });

        it('egne attributter overstyrer de innebygde tekstene', () => {
            const el = mountBare('<ix-calendar lang="en-GB" data-prev-label="Back"></ix-calendar>');
            expect(el.querySelector('.ix-calendar__prev')?.getAttribute('aria-label')).toBe('Back');
            expect(el.querySelector('.ix-calendar__next')?.getAttribute('aria-label')).toBe('Next month');
        });

        it('bytter språk når lang endres', () => {
            const el = mountBare('<ix-calendar></ix-calendar>');
            el.setAttribute('lang', 'nn-NO');
            expect(el.querySelector('.ix-calendar__prev')?.getAttribute('aria-label')).toBe('Førre månad');
        });
    });

    describe('sperrede datoer', () => {
        it('sperrer data-disabled-dates og datoer utenfor min/max', () => {
            const el = mount('min="2026-12-05" max="2026-12-28" data-disabled-dates="2026-12-24, 2026-12-25"');
            expect(day(el, '2026-12-04').getAttribute('aria-disabled')).toBe('true');
            expect(day(el, '2026-12-05').hasAttribute('aria-disabled')).toBe(false);
            expect(day(el, '2026-12-24').getAttribute('aria-disabled')).toBe('true');
            expect(day(el, '2026-12-29').getAttribute('aria-disabled')).toBe('true');
        });

        it('ignorerer klikk på sperret dato', () => {
            const el = mount('data-disabled-dates="2026-12-24"');
            const listener = vi.fn();
            el.addEventListener('change', listener);
            day(el, '2026-12-24').click();
            expect(listener).not.toHaveBeenCalled();
            expect(el.hasAttribute('value')).toBe(false);
        });

        it('sperrer forrige/neste når hele måneden er utenfor min/max', () => {
            const el = mount('min="2026-12-01" max="2026-12-31"');
            expect(el.querySelector('.ix-calendar__prev')?.getAttribute('aria-disabled')).toBe('true');
            expect(el.querySelector('.ix-calendar__next')?.getAttribute('aria-disabled')).toBe('true');
            (el.querySelector('.ix-calendar__next') as HTMLButtonElement).click();
            expect(el.querySelector('table caption')?.textContent).toBe('Desember 2026');
        });

        it('starter innenfor min/max når i dag er utenfor', () => {
            const el = mount('min="2027-03-10"');
            expect(focusedDay(el).dataset.date).toBe('2027-03-10');
        });

        it('begrenser årslista til min/max', () => {
            const el = mount('min="2025-06-01" max="2027-06-01"');
            const years = [...el.querySelectorAll<HTMLOptionElement>('.ix-calendar__year option')].map((o) => o.value);
            expect(years).toEqual(['2025', '2026', '2027']);
        });

        it('har 100 år bakover og 10 fram uten min/max', () => {
            const el = mount();
            const years = el.querySelectorAll<HTMLOptionElement>('.ix-calendar__year option');
            expect(years[0].value).toBe('1926');
            expect(years[years.length - 1].value).toBe('2036');
        });
    });

    describe('valg', () => {
        it('setter value og sender change med detail.value', () => {
            const el = mount();
            const listener = vi.fn();
            el.addEventListener('change', listener);
            day(el, '2026-12-10').click();
            expect(el.value).toBe('2026-12-10');
            expect(listener).toHaveBeenCalledTimes(1);
            expect((listener.mock.calls[0][0] as CustomEvent).detail).toEqual({ value: '2026-12-10' });
            expect(day(el, '2026-12-10').getAttribute('aria-pressed')).toBe('true');
        });

        it('flytter tabstoppet tilbake når valgt dag klikkes på nytt', () => {
            const el = mount('value="2026-12-10"');
            press(focusedDay(el), 'ArrowRight');
            expect(focusedDay(el).dataset.date).toBe('2026-12-11');
            day(el, '2026-12-10').click();
            expect(focusedDay(el).dataset.date).toBe('2026-12-10');
        });

        it('«I dag» viser måneden igjen når dagens dato alt er valgt', () => {
            const el = mount('value="2026-12-07"');
            chooseOption(el.querySelector('.ix-calendar__month select')!, '2');
            expect(el.querySelector('table caption')?.textContent).toBe('Februar 2026');
            el.querySelector<HTMLButtonElement>('.ix-calendar__footer > button')!.click();
            expect(el.querySelector('table caption')?.textContent).toBe('Desember 2026');
            expect(focusedDay(el).dataset.date).toBe('2026-12-07');
        });

        it('beholder fokus på valgt dag etter valg', () => {
            const el = mount();
            day(el, '2026-12-10').focus();
            day(el, '2026-12-10').click();
            expect(document.activeElement).toBe(day(el, '2026-12-10'));
        });

        it('sender ikke change videre fra måned- og årslista', () => {
            const el = mount();
            const listener = vi.fn();
            el.addEventListener('change', listener);
            document.body.addEventListener('change', listener);
            chooseOption(el.querySelector('.ix-calendar__month select')!, '3');
            expect(listener).not.toHaveBeenCalled();
            document.body.removeEventListener('change', listener);
        });

        it('følger value satt utenfra', () => {
            const el = mount('value="2026-12-15"');
            el.value = '2027-02-03';
            expect(el.querySelector('table caption')?.textContent).toBe('Februar 2027');
            expect(day(el, '2027-02-03').getAttribute('aria-pressed')).toBe('true');
        });

        it('ignorerer ugyldig value', () => {
            const el = mount('value="2026-02-30"');
            expect(el.value).toBe('');
            expect(focusedDay(el).dataset.date).toBe('2026-12-07');
        });
    });

    describe('I dag-knappen', () => {
        function todayButton(el: IxCalendar): HTMLButtonElement {
            return el.querySelector<HTMLButtonElement>('.ix-calendar__footer > button')!;
        }

        it('har innebygd tekst per språk og kan overstyres', () => {
            expect(todayButton(mount()).textContent).toBe('I dag');
            expect(todayButton(mount('', 'en-GB')).textContent).toBe('Today');
            expect(todayButton(mount('data-today-label="Idag"')).textContent).toBe('Idag');
        });

        it('velger dagens dato og viser måneden', () => {
            const el = mount('value="2025-03-14"');
            const listener = vi.fn();
            el.addEventListener('change', listener);
            todayButton(el).click();
            expect(el.value).toBe('2026-12-07');
            expect(listener.mock.calls[0][0].detail).toEqual({ value: '2026-12-07' });
            expect(day(el, '2026-12-07').getAttribute('aria-pressed')).toBe('true');
        });

        it('er skjult når dagens dato ikke kan velges', () => {
            const footer = (el: IxCalendar) => el.querySelector<HTMLElement>('.ix-calendar__footer')!;
            const el = mount('data-disabled-dates="2026-12-07"');
            const listener = vi.fn();
            el.addEventListener('change', listener);
            expect(footer(el).hidden).toBe(true);
            todayButton(el).click();
            expect(listener).not.toHaveBeenCalled();
            expect(footer(mount('max="2026-12-01"')).hidden).toBe(true);
            expect(footer(mount('min="2026-12-08"')).hidden).toBe(true);
            expect(footer(mount()).hidden).toBe(false);
        });

        it('vises igjen når dagens dato blir tillatt', () => {
            const el = mount('max="2026-12-01"');
            el.setAttribute('max', '2026-12-31');
            expect(el.querySelector<HTMLElement>('.ix-calendar__footer')!.hidden).toBe(false);
        });
    });

    describe('tastatur', () => {
        it.each([
            ['ArrowRight', false, '2026-12-16'],
            ['ArrowLeft', false, '2026-12-14'],
            ['ArrowDown', false, '2026-12-22'],
            ['ArrowUp', false, '2026-12-08'],
            ['Home', false, '2026-12-14'],
            ['End', false, '2026-12-20'],
            ['PageDown', false, '2027-01-15'],
            ['PageUp', false, '2026-11-15'],
            ['PageDown', true, '2027-12-15'],
            ['PageUp', true, '2025-12-15'],
        ])('%s (shift: %s) flytter fokus til %s', (key, shift, expected) => {
            const el = mount('value="2026-12-15"');
            focusedDay(el).focus();
            press(focusedDay(el), key, shift);
            expect(focusedDay(el).dataset.date).toBe(expected);
            expect(document.activeElement).toBe(focusedDay(el));
        });

        it('krysser årsgrensen med piltast', () => {
            const el = mount('value="2026-12-31"');
            press(focusedDay(el), 'ArrowRight');
            expect(focusedDay(el).dataset.date).toBe('2027-01-01');
            expect(el.querySelector<HTMLSelectElement>('.ix-calendar__year select')?.value).toBe('2027');
        });

        it('bruker siste dag når måneden er kortere', () => {
            const el = mount('value="2027-01-31"');
            press(focusedDay(el), 'PageDown');
            expect(focusedDay(el).dataset.date).toBe('2027-02-28');
        });

        it('går ikke forbi max', () => {
            const el = mount('value="2026-12-30" max="2026-12-31"');
            press(focusedDay(el), 'ArrowDown');
            expect(focusedDay(el).dataset.date).toBe('2026-12-31');
        });

        it('lar fokus gå til sperrede datoer', () => {
            const el = mount('value="2026-12-23" data-disabled-dates="2026-12-24"');
            press(focusedDay(el), 'ArrowRight');
            expect(focusedDay(el).dataset.date).toBe('2026-12-24');
        });
    });

    describe('hode', () => {
        it('neste måned bytter måned og annonserer den', () => {
            const el = mount('value="2026-12-15"');
            (el.querySelector('.ix-calendar__next') as HTMLButtonElement).click();
            expect(el.querySelector('table caption')?.textContent).toBe('Januar 2027');
            expect(el.querySelector('[aria-live="polite"]')?.textContent).toBe('Januar 2027');
            expect(focusedDay(el).dataset.date).toBe('2027-01-15');
        });

        it('månedslista bytter måned', () => {
            const el = mount('value="2026-12-15"');
            chooseOption(el.querySelector('.ix-calendar__month select')!, '2');
            expect(focusedDay(el).dataset.date).toBe('2026-02-15');
        });

        it('årslista bytter år', () => {
            const el = mount('value="2026-12-15"');
            chooseOption(el.querySelector('.ix-calendar__year select')!, '1990');
            expect(focusedDay(el).dataset.date).toBe('1990-12-15');
        });

        it('sperrer måneder utenfor min/max i månedslista', () => {
            const el = mount('value="2026-12-15" min="2026-11-10"');
            const options = el.querySelectorAll<HTMLOptionElement>('.ix-calendar__month option');
            expect(options[9].disabled).toBe(true); // oktober
            expect(options[10].disabled).toBe(false); // november
        });

        it('viser månedsnavn med stor forbokstav', () => {
            const el = mount();
            expect(el.querySelector('.ix-calendar__month option')?.textContent).toBe('Januar');
        });
    });

    describe('cleanup', () => {
        it('reagerer ikke på klikk etter disconnect', () => {
            const el = mount();
            const button = day(el, '2026-12-10');
            el.remove();
            const listener = vi.fn();
            el.addEventListener('change', listener);
            button.click();
            expect(listener).not.toHaveBeenCalled();
        });

        it('har ikke doble lyttere etter remount', () => {
            const el = mount();
            const parent = el.parentElement!;
            el.remove();
            parent.append(el);
            const listener = vi.fn();
            el.addEventListener('change', listener);
            day(el, '2026-12-10').click();
            expect(listener).toHaveBeenCalledTimes(1);
        });
    });

    it('focus() fokuserer dagen med tabstoppet', () => {
        const el = mount('value="2026-12-15"');
        el.focus();
        expect(document.activeElement).toBe(day(el, '2026-12-15'));
    });
});
