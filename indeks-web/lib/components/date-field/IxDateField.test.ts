import { describe, expect, it, vi, afterEach } from 'vitest';
import { IxDateField } from './IxDateField';
import { IxCalendar } from '../calendar/IxCalendar';

if (!customElements.get('ix-date-field')) {
    customElements.define('ix-date-field', IxDateField);
}
if (!customElements.get('ix-calendar')) {
    customElements.define('ix-calendar', IxCalendar);
}

function mount(html: string): IxDateField {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = html;
    document.body.appendChild(wrapper);
    return wrapper.querySelector('ix-date-field')!;
}

function visibleInput(el: IxDateField): HTMLInputElement {
    return el.querySelector<HTMLInputElement>('.ix-text-field input:not(.ix-date-field__native)')!;
}

function nativeInput(el: IxDateField): HTMLInputElement {
    return el.querySelector<HTMLInputElement>('input.ix-date-field__native')!;
}

afterEach(() => {
    document.body.innerHTML = '';
    vi.unstubAllGlobals();
});

/** matchMedia som svarer `matches` på kalender-spørringen, og kan endres etterpå. */
function stubMedia(matches: boolean) {
    const listeners = new Set<() => void>();
    const media = {
        matches,
        media: '',
        addEventListener: (_: string, fn: () => void) => listeners.add(fn),
        removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
    };
    vi.stubGlobal('matchMedia', () => media);
    return {
        set(next: boolean) {
            media.matches = next;
            listeners.forEach((fn) => fn());
        },
        listeners,
    };
}

const FIELD = `<div class="ix-text-field"><input data-format="date" /></div>`;

function toggleOf(el: IxDateField): HTMLButtonElement {
    return el.querySelector<HTMLButtonElement>('button.ix-date-field__toggle')!;
}

function popupOf(el: IxDateField): HTMLElement | null {
    return el.querySelector<HTMLElement>('.ix-date-field__popup');
}

describe('IxDateField', () => {
    it('injiserer kalenderknapp og native date-input i .ix-text-field', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender">
                <div class="ix-text-field"><input data-format="date" /></div>
            </ix-date-field>
        `);
        const toggle = el.querySelector('button.ix-date-field__toggle');
        const native = el.querySelector('input.ix-date-field__native');
        expect(toggle).not.toBeNull();
        expect(toggle!.getAttribute('type')).toBe('button');
        expect(toggle!.getAttribute('aria-label')).toBe('Åpne kalender');
        // Desktop: knappen er tastaturets vei inn i kalenderen — den skal være
        // fokuserbar (tabbar) og ikke skjult for skjermleser.
        expect((toggle as HTMLButtonElement).tabIndex).toBe(0);
        expect(toggle!.hasAttribute('aria-hidden')).toBe(false);
        expect(native).not.toBeNull();
        expect(native!.getAttribute('type')).toBe('date');
        expect(native!.getAttribute('aria-hidden')).toBe('true');
        expect(native!.getAttribute('tabindex')).toBe('-1');
    });

    it('genererer ikke dobbelt hvis elementene finnes fra før (idempotent)', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender">
                <div class="ix-text-field">
                    <input data-format="date" />
                    <button class="ix-date-field__toggle" type="button"></button>
                    <input class="ix-date-field__native" type="date" />
                </div>
            </ix-date-field>
        `);
        expect(el.querySelectorAll('button.ix-date-field__toggle')).toHaveLength(1);
        expect(el.querySelectorAll('input.ix-date-field__native')).toHaveLength(1);
    });

    it('setter ikke data-touch på desktop (jsdom er ikke-touch)', () => {
        // På desktop lar CSS pekeren gå gjennom native-inputen til knappen; touch-
        // markøren skal derfor være fraværende. IS_TOUCH leses fra userAgent ved
        // modullasting, som i jsdom ikke er en mobil-UA.
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender">
                <div class="ix-text-field"><input data-format="date" /></div>
            </ix-date-field>
        `);
        expect(el.hasAttribute('data-touch')).toBe(false);
    });

    it('setter name på native og fjerner det fra synlig input', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender" name="fodt">
                <div class="ix-text-field"><input data-format="date" name="fodt" /></div>
            </ix-date-field>
        `);
        expect(nativeInput(el).name).toBe('fodt');
        expect(visibleInput(el).hasAttribute('name')).toBe(false);
    });

    it('speiler min/max/disabled/readonly til native input', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender" min="2020-01-01" max="2030-12-31" disabled readonly>
                <div class="ix-text-field"><input data-format="date" /></div>
            </ix-date-field>
        `);
        const native = nativeInput(el);
        expect(native.min).toBe('2020-01-01');
        expect(native.max).toBe('2030-12-31');
        expect(native.disabled).toBe(true);
        expect(native.readOnly).toBe(true);
    });

    it('oppdaterer native min ved attributtendring etter mount', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender">
                <div class="ix-text-field"><input data-format="date" /></div>
            </ix-date-field>
        `);
        el.setAttribute('min', '2021-06-01');
        expect(nativeInput(el).min).toBe('2021-06-01');
    });

    it('native change (ISO) → synlig viser dd.mm.åååå og host emitter change', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender">
                <div class="ix-text-field"><input data-format="date" /></div>
            </ix-date-field>
        `);
        const changes: string[] = [];
        el.addEventListener('change', () => changes.push(nativeInput(el).value));

        const native = nativeInput(el);
        native.value = '1990-05-17';
        native.dispatchEvent(new Event('change', { bubbles: true }));

        expect(visibleInput(el).value).toBe('17.05.1990');
        expect(changes).toEqual(['1990-05-17']);
    });

    it('synlig input (dd.mm.åååå-siffer) → native får ISO', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender">
                <div class="ix-text-field"><input data-format="date" /></div>
            </ix-date-field>
        `);
        const input = visibleInput(el);
        input.value = '17.05.1990';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        expect(nativeInput(el).value).toBe('1990-05-17');
    });

    it('ufullstendig synlig verdi gir tom native ISO', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender">
                <div class="ix-text-field"><input data-format="date" /></div>
            </ix-date-field>
        `);
        const input = visibleInput(el);
        input.value = '17.05';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        expect(nativeInput(el).value).toBe('');
    });

    it('enkeltsifret dag/måned (1.1.2026) → native får ISO', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender">
                <div class="ix-text-field"><input data-format="date" /></div>
            </ix-date-field>
        `);
        const input = visibleInput(el);
        input.value = '1.1.2026';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        expect(nativeInput(el).value).toBe('2026-01-01');
    });

    it('blandet enkelt-/tosifret (1.5.1990) → native får ISO', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender">
                <div class="ix-text-field"><input data-format="date" /></div>
            </ix-date-field>
        `);
        const input = visibleInput(el);
        input.value = '1.5.1990';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        expect(nativeInput(el).value).toBe('1990-05-01');
    });

    it('8 sifre uten skilletegn (01012026) → native får ISO', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender">
                <div class="ix-text-field"><input data-format="date" /></div>
            </ix-date-field>
        `);
        const input = visibleInput(el);
        input.value = '01012026';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        expect(nativeInput(el).value).toBe('2026-01-01');
    });

    it('2-sifret år (1.1.26) → native får ISO med 20xx', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender">
                <div class="ix-text-field"><input data-format="date" /></div>
            </ix-date-field>
        `);
        const input = visibleInput(el);
        input.value = '1.1.26';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        expect(nativeInput(el).value).toBe('2026-01-01');
    });

    it('ufullstendig/tvetydig verdi gir tom native ISO', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender">
                <div class="ix-text-field"><input data-format="date" /></div>
            </ix-date-field>
        `);
        const input = visibleInput(el);
        for (const value of ['1.1.', '112026']) {
            input.value = value;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            expect(nativeInput(el).value, value).toBe('');
        }
    });

    it('value-attributt (ISO) seeder både native og synlig', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender" value="2000-12-24">
                <div class="ix-text-field"><input data-format="date" /></div>
            </ix-date-field>
        `);
        expect(nativeInput(el).value).toBe('2000-12-24');
        expect(visibleInput(el).value).toBe('24.12.2000');
    });

    it('emitterer kun én change per faktisk endring (ingen løkke)', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender">
                <div class="ix-text-field"><input data-format="date" /></div>
            </ix-date-field>
        `);
        let count = 0;
        el.addEventListener('change', () => count++);
        const native = nativeInput(el);
        native.value = '1990-05-17';
        native.dispatchEvent(new Event('change', { bubbles: true }));
        expect(count).toBe(1);
    });

    it('klikk på kalenderknapp kaster ikke selv om showPicker mangler', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender">
                <div class="ix-text-field"><input data-format="date" /></div>
            </ix-date-field>
        `);
        const toggle = el.querySelector<HTMLButtonElement>('button.ix-date-field__toggle')!;
        expect(() => toggle.click()).not.toThrow();
    });

    it('har innebygd navn på knappen ut fra nærmeste lang', () => {
        expect(toggleOf(mount(`<ix-date-field>${FIELD}</ix-date-field>`)).getAttribute('aria-label')).toBe(
            'Åpne kalender'
        );
        expect(
            toggleOf(mount(`<div lang="nn-NO"><ix-date-field>${FIELD}</ix-date-field></div>`)).getAttribute(
                'aria-label'
            )
        ).toBe('Opne kalender');
        expect(toggleOf(mount(`<ix-date-field lang="en-GB">${FIELD}</ix-date-field>`)).getAttribute('aria-label')).toBe(
            'Open calendar'
        );
    });

    describe('kalendermodus', () => {
        it('bruker nettleserens velger når matchMedia mangler eller ikke treffer', () => {
            const el = mount(`<ix-date-field>${FIELD}</ix-date-field>`);
            expect(el.picker).toBe('native');
            expect(toggleOf(el).hasAttribute('aria-haspopup')).toBe(false);
            stubMedia(false);
            expect(mount(`<ix-date-field>${FIELD}</ix-date-field>`).picker).toBe('native');
        });

        it('auto bruker kalenderen ved presis peker og bred skjerm, og følger endringer', () => {
            const media = stubMedia(true);
            const el = mount(`<ix-date-field>${FIELD}</ix-date-field>`);
            expect(el.picker).toBe('calendar');
            expect(toggleOf(el).getAttribute('aria-haspopup')).toBe('dialog');
            expect(toggleOf(el).getAttribute('aria-expanded')).toBe('false');
            media.set(false);
            expect(el.picker).toBe('native');
        });

        it('data-picker tvinger valget', () => {
            stubMedia(true);
            expect(mount(`<ix-date-field data-picker="native">${FIELD}</ix-date-field>`).picker).toBe('native');
            vi.unstubAllGlobals();
            stubMedia(false);
            const el = mount(`<ix-date-field data-picker="calendar">${FIELD}</ix-date-field>`);
            expect(el.picker).toBe('calendar');
            el.removeAttribute('data-picker');
            expect(el.picker).toBe('native');
        });

        it('åpner popup med kalender på valgt dato og flytter fokus inn', () => {
            stubMedia(true);
            const el = mount(
                `<ix-date-field value="2026-03-14" min="2026-01-01" data-disabled-dates="2026-03-20" data-prev-label="Tilbake">${FIELD}</ix-date-field>`
            );
            toggleOf(el).click();
            const popup = popupOf(el)!;
            expect(popup.hidden).toBe(false);
            expect(popup.getAttribute('role')).toBe('dialog');
            expect(popup.getAttribute('aria-label')).toBe('Velg dato');
            expect(toggleOf(el).getAttribute('aria-expanded')).toBe('true');
            expect(toggleOf(el).getAttribute('aria-controls')).toBe(popup.id);
            const calendar = popup.querySelector('ix-calendar')!;
            expect(calendar.getAttribute('value')).toBe('2026-03-14');
            expect(calendar.getAttribute('min')).toBe('2026-01-01');
            expect(calendar.getAttribute('data-disabled-dates')).toBe('2026-03-20');
            expect(calendar.getAttribute('data-prev-label')).toBe('Tilbake');
            expect((document.activeElement as HTMLElement).dataset.date).toBe('2026-03-14');
        });

        it('valg i kalenderen gir ISO, synlig dd.mm.åååå, én change uten detail, og lukker', () => {
            stubMedia(true);
            const el = mount(`<ix-date-field name="dato">${FIELD}</ix-date-field>`);
            const events: Event[] = [];
            el.addEventListener('change', (e) => events.push(e));
            toggleOf(el).click();
            popupOf(el)!.querySelector<HTMLButtonElement>('button[data-date]')!.click();
            const iso = nativeInput(el).value;
            expect(iso).toMatch(/^\d{4}-\d{2}-01$/);
            expect(visibleInput(el).value).toBe(`01.${iso.slice(5, 7)}.${iso.slice(0, 4)}`);
            expect(events).toHaveLength(1);
            expect((events[0] as CustomEvent).detail).toBeNull();
            expect(popupOf(el)!.hidden).toBe(true);
            expect(document.activeElement).toBe(toggleOf(el));
        });

        it('Escape lukker og gir fokus tilbake til knappen', () => {
            stubMedia(true);
            const el = mount(`<ix-date-field>${FIELD}</ix-date-field>`);
            toggleOf(el).click();
            const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
            document.activeElement!.dispatchEvent(event);
            expect(event.defaultPrevented).toBe(true);
            expect(popupOf(el)!.hidden).toBe(true);
            expect(document.activeElement).toBe(toggleOf(el));
        });

        it('klikk utenfor lukker uten å flytte fokus', () => {
            stubMedia(true);
            const el = mount(`<ix-date-field>${FIELD}</ix-date-field>`);
            toggleOf(el).click();
            document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
            expect(popupOf(el)!.hidden).toBe(true);
            expect(toggleOf(el).getAttribute('aria-expanded')).toBe('false');
        });

        it('knappen lukker en åpen popup', () => {
            stubMedia(true);
            const el = mount(`<ix-date-field>${FIELD}</ix-date-field>`);
            toggleOf(el).click();
            toggleOf(el).click();
            expect(popupOf(el)!.hidden).toBe(true);
        });

        it('åpner ikke når feltet er disabled eller readonly', () => {
            stubMedia(true);
            const el = mount(`<ix-date-field disabled>${FIELD}</ix-date-field>`);
            toggleOf(el).click();
            expect(popupOf(el)).toBeNull();
            const ro = mount(`<ix-date-field readonly>${FIELD}</ix-date-field>`);
            toggleOf(ro).click();
            expect(popupOf(ro)).toBeNull();
        });

        it('lukker når fokus forlater feltet', async () => {
            stubMedia(true);
            const el = mount(`<ix-date-field>${FIELD}</ix-date-field><button id="etter">Etter</button>`);
            toggleOf(el).click();
            document.getElementById('etter')!.focus();
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(popupOf(el)!.hidden).toBe(true);
        });

        it('rydder opp popup og lyttere ved fjerning', () => {
            const media = stubMedia(true);
            const el = mount(`<ix-date-field>${FIELD}</ix-date-field>`);
            toggleOf(el).click();
            el.remove();
            expect(media.listeners.size).toBe(0);
            expect(popupOf(el)).toBeNull();
        });
    });

    it('advarer i DEV når .ix-text-field mangler, uten å krasje', () => {
        const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
        expect(() => mount(`<ix-date-field data-open-label="Åpne kalender"></ix-date-field>`)).not.toThrow();
        expect(spy).toHaveBeenCalled();
        spy.mockRestore();
    });

    it('rydder opp lyttere i disconnectedCallback (synk-logikk kjører ikke etter fjerning)', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender">
                <div class="ix-text-field"><input data-format="date" /></div>
            </ix-date-field>
        `);
        const native = nativeInput(el);
        const input = visibleInput(el);
        el.remove();
        // Etter fjerning skal vår native-lytter være borte: den synlige inputen
        // oppdateres ikke lenger (DOM kan fortsatt boble native-eventet, men vår
        // synk-logikk kjører ikke).
        native.value = '1990-05-17';
        native.dispatchEvent(new Event('change', { bubbles: true }));
        expect(input.value).toBe('');
    });

    it('remount fungerer uten dupliserte lyttere', () => {
        const el = mount(`
            <ix-date-field data-open-label="Åpne kalender">
                <div class="ix-text-field"><input data-format="date" /></div>
            </ix-date-field>
        `);
        const parent = el.parentElement!;
        el.remove();
        parent.appendChild(el);

        let count = 0;
        el.addEventListener('change', () => count++);
        const native = nativeInput(el);
        native.value = '1990-05-17';
        native.dispatchEvent(new Event('change', { bubbles: true }));
        expect(count).toBe(1);
    });
});
