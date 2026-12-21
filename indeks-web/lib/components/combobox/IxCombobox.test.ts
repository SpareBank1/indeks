import { afterEach, describe, expect, it, vi } from 'vitest';
import { IxCombobox } from './IxCombobox';

if (!customElements.get('ix-combobox')) {
    customElements.define('ix-combobox', IxCombobox);
}

function mount(html: string): IxCombobox {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = html;
    document.body.appendChild(wrapper);
    return wrapper.querySelector('ix-combobox')!;
}

const OPTIONS = `
  <div class="ix-combobox__option" data-value="47"><span class="ix-combobox__option-label">Norge</span><span class="ix-combobox__option-description">+47</span></div>
  <div class="ix-combobox__option" data-value="46"><span class="ix-combobox__option-label">Sverige</span></div>
  <div class="ix-combobox__option" data-value="45"><span class="ix-combobox__option-label">Danmark</span></div>
  <div class="ix-combobox__option" data-value="354"><span class="ix-combobox__option-label">Åland</span></div>
`;

function single(extraHostAttrs = ''): IxCombobox {
    return mount(`
    <ix-combobox data-no-hits-text="Ingen treff" ${extraHostAttrs}>
      <div class="ix-text-field">
        <input aria-label="Land" />
        <button class="ix-combobox__toggle" aria-label="Vis alternativer"></button>
      </div>
      <div class="ix-combobox__listbox">${OPTIONS}</div>
      <div class="ix-combobox__no-hits" role="status" hidden>Ingen treff</div>
      <select data-field="native" hidden></select>
    </ix-combobox>
  `);
}

function multi(extraHostAttrs = ''): IxCombobox {
    return mount(`
    <ix-combobox multiple data-no-hits-text="Ingen treff" data-remove-chip-label="fjern" data-arrow-hint-text="Bruk piltast" data-chips-label="Valgte alternativer" ${extraHostAttrs}>
      <div data-field="chips"></div>
      <div class="ix-text-field">
        <input aria-label="Land" />
        <button class="ix-combobox__toggle" aria-label="Vis alternativer"></button>
      </div>
      <div class="ix-combobox__listbox">${OPTIONS}</div>
      <div class="ix-combobox__no-hits" role="status" hidden>Ingen treff</div>
      <select data-field="native" name="land" hidden></select>
    </ix-combobox>
  `);
}

function input(el: IxCombobox): HTMLInputElement {
    return el.querySelector('input')!;
}
function listbox(el: IxCombobox): HTMLElement {
    return el.querySelector('.ix-combobox__listbox')!;
}
function options(el: IxCombobox): HTMLElement[] {
    return Array.from(el.querySelectorAll<HTMLElement>('.ix-combobox__option'));
}
function press(el: IxCombobox, key: string, target: HTMLElement = input(el)): void {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
}
function type(el: IxCombobox, value: string): void {
    input(el).value = value;
    input(el).dispatchEvent(new Event('input', { bubbles: true }));
}

afterEach(() => {
    document.body.innerHTML = '';
});

describe('IxCombobox', () => {
    describe('ARIA-oppsett', () => {
        it('setter combobox-ARIA på input', () => {
            const el = single();
            const inp = input(el);
            expect(inp.getAttribute('role')).toBe('combobox');
            expect(inp.getAttribute('aria-autocomplete')).toBe('list');
            expect(inp.getAttribute('autocomplete')).toBe('off');
            expect(inp.getAttribute('spellcheck')).toBe('false');
            expect(inp.getAttribute('aria-expanded')).toBe('false');
            expect(inp.getAttribute('aria-controls')).toBe(listbox(el).id);
        });

        it('setter listbox-rolle og genererer id', () => {
            const el = single();
            expect(listbox(el).getAttribute('role')).toBe('listbox');
            expect(listbox(el).id).toMatch(/^ix-combobox-listbox-\d+$/);
        });

        it('gir hver option role og stabil id (single: ingen aria-selected på uvalgte)', () => {
            const el = single();
            for (const o of options(el)) {
                expect(o.getAttribute('role')).toBe('option');
                expect(o.id).toBeTruthy();
                // Single (APG): uvalgte options har ikke aria-selected i det hele tatt.
                expect(o.hasAttribute('aria-selected')).toBe(false);
            }
        });

        it('setter aria-multiselectable=true kun i multi', () => {
            expect(listbox(single()).getAttribute('aria-multiselectable')).toBe('false');
            expect(listbox(multi()).getAttribute('aria-multiselectable')).toBe('true');
        });

        it('respekterer eksisterende input-id', () => {
            const el = mount(`
              <ix-combobox>
                <div class="ix-text-field"><input id="egen-id" aria-label="x" /></div>
                <div class="ix-combobox__listbox">${OPTIONS}</div>
                <select data-field="native" hidden></select>
              </ix-combobox>`);
            expect(input(el).id).toBe('egen-id');
        });

        it('konfigurerer toggle-knapp', () => {
            const toggle = single().querySelector<HTMLButtonElement>('.ix-combobox__toggle')!;
            expect(toggle.type).toBe('button');
            expect(toggle.getAttribute('aria-label')).toBeTruthy();
        });
    });

    describe('åpne / lukke', () => {
        it('lista er skjult ved start', () => {
            expect(listbox(single()).hidden).toBe(true);
        });

        it('klikk på toggle åpner og lukker', () => {
            const el = single();
            const toggle = el.querySelector<HTMLButtonElement>('.ix-combobox__toggle')!;
            toggle.click();
            expect(listbox(el).hidden).toBe(false);
            expect(input(el).getAttribute('aria-expanded')).toBe('true');
            expect(el.hasAttribute('data-open')).toBe(true);
            toggle.click();
            expect(listbox(el).hidden).toBe(true);
            expect(el.hasAttribute('data-open')).toBe(false);
        });

        it('ArrowDown åpner lista', () => {
            const el = single();
            press(el, 'ArrowDown');
            expect(listbox(el).hidden).toBe(false);
        });

        it('Escape lukker lista', () => {
            const el = single();
            press(el, 'ArrowDown');
            press(el, 'Escape');
            expect(listbox(el).hidden).toBe(true);
        });

        it('Escape lukker lista selv når target ikke er inputen', () => {
            const el = single();
            press(el, 'ArrowDown');
            // I nettleseren er Escape-target ikke garantert inputen — send fra
            // listboxen (bubbler til host-lytteren) og verifiser at den lukkes.
            press(el, 'Escape', listbox(el));
            expect(listbox(el).hidden).toBe(true);
            expect(input(el).getAttribute('aria-expanded')).toBe('false');
        });

        it('klikk utenfor lukker lista', () => {
            const el = single();
            press(el, 'ArrowDown');
            document.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
            expect(listbox(el).hidden).toBe(true);
        });
    });

    describe('lista følger feltet', () => {
        // Kjør framene for hånd, så testen bestemmer når feltet flytter seg.
        function fakeFrames(): { run: () => void; pending: () => number } {
            let callbacks = new Map<number, FrameRequestCallback>();
            let id = 0;
            vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
                callbacks.set(++id, cb);
                return id;
            });
            vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((frame) => {
                callbacks.delete(frame);
            });
            return {
                run: () => {
                    const due = callbacks;
                    callbacks = new Map();
                    due.forEach((cb) => cb(0));
                },
                pending: () => callbacks.size,
            };
        }

        function moveField(el: IxCombobox, top: number): void {
            el.querySelector<HTMLElement>('.ix-text-field')!.getBoundingClientRect = () =>
                ({
                    top,
                    bottom: top + 40,
                    left: 0,
                    right: 300,
                    width: 300,
                    height: 40,
                    x: 0,
                    y: top,
                    toJSON: () => ({}),
                }) as DOMRect;
        }

        afterEach(() => {
            vi.restoreAllMocks();
        });

        it('flytter lista når feltet flytter seg uten scroll eller resize', () => {
            const frames = fakeFrames();
            const el = single();
            moveField(el, 300);
            press(el, 'ArrowDown');
            expect(listbox(el).style.top).toBe(`${300 + 40 + 4}px`);

            // Innhold under feltet gjør en sentrert modal høyere, og feltet flytter seg opp.
            moveField(el, 220);
            frames.run();
            expect(listbox(el).style.top).toBe(`${220 + 40 + 4}px`);
        });

        it('slutter å sjekke når lista lukkes eller komponenten fjernes', () => {
            const frames = fakeFrames();
            const el = single();
            press(el, 'ArrowDown');
            frames.run();
            expect(frames.pending()).toBe(1);
            press(el, 'Escape');
            expect(frames.pending()).toBe(0);

            press(el, 'ArrowDown');
            el.remove();
            expect(frames.pending()).toBe(0);
        });

        describe('høyre kant', () => {
            // Lista er bredere enn feltet når min-width i CSS slår inn.
            function openNarrow(vw: number, left: number, listWidth: number): HTMLElement {
                Object.defineProperty(document.documentElement, 'clientWidth', { value: vw, configurable: true });
                const el = single();
                const field = el.querySelector<HTMLElement>('.ix-text-field')!;
                const listbox = el.querySelector<HTMLElement>('.ix-combobox__listbox')!;
                field.getBoundingClientRect = () =>
                    ({
                        top: 100,
                        bottom: 140,
                        left,
                        right: left + 150,
                        width: 150,
                        height: 40,
                        x: left,
                        y: 100,
                        toJSON: () => ({}),
                    }) as DOMRect;
                Object.defineProperty(listbox, 'offsetWidth', { value: listWidth, configurable: true });
                press(el, 'ArrowDown');
                return listbox;
            }

            afterEach(() => {
                delete (document.documentElement as { clientWidth?: number }).clientWidth;
            });

            it('står under feltet når den får plass', () => {
                expect(openNarrow(1280, 16, 256).style.left).toBe('16px');
            });

            it('flyttes til venstre så den ikke går utenfor skjermen', () => {
                // Felt til høyre på en telefon: 375 - 256 - 8 = 111.
                expect(openNarrow(375, 200, 256).style.left).toBe('111px');
            });

            it('holder 8 px fra venstre kant når skjermen er smalere enn lista', () => {
                // 200 % zoom på en telefon gir en viewport på 187 px.
                expect(openNarrow(187, 16, 171).style.left).toBe('8px');
            });

            it('flyttes når skjermen blir smalere, også uten at feltet flytter seg', () => {
                const frames = fakeFrames();
                const listbox = openNarrow(800, 200, 256);
                expect(listbox.style.left).toBe('200px');

                // Telefonen snus, eller vinduet gjøres smalere: 375 - 256 - 8 = 111.
                Object.defineProperty(document.documentElement, 'clientWidth', { value: 375, configurable: true });
                frames.run();
                expect(listbox.style.left).toBe('111px');
            });
        });
    });

    describe('filtrering', () => {
        it('skjuler options som ikke matcher', () => {
            const el = single();
            type(el, 'sve');
            const visible = options(el).filter((o) => !o.hidden);
            expect(visible).toHaveLength(1);
            expect(visible[0].getAttribute('data-value')).toBe('46');
        });

        it('matcher på data-value', () => {
            const el = single();
            type(el, '46');
            const visible = options(el).filter((o) => !o.hidden);
            expect(visible.map((o) => o.getAttribute('data-value'))).toEqual(['46']);
        });

        it('matcher på beskrivelse (2. linje)', () => {
            const el = single();
            // Kun Norge har beskrivelsen "+47"; verdien er "47".
            type(el, '+47');
            const visible = options(el).filter((o) => !o.hidden);
            expect(visible.map((o) => o.getAttribute('data-value'))).toEqual(['47']);
        });

        it('er case-uavhengig, også for æøå (Å = egen bokstav i norsk)', () => {
            const el = single();
            // Norsk collator: Å er egen bokstav, ikke aksentert A. Case-uavhengig
            // treff på selve Å-en (ÅL → Åland), men "al" skal IKKE matche Åland.
            type(el, 'ÅL');
            const visible = options(el).filter((o) => !o.hidden);
            expect(visible.map((o) => o.getAttribute('data-value'))).toEqual(['354']);
        });

        it('viser no-hits-tekst når 0 treff', () => {
            const el = single();
            type(el, 'zzzzz');
            const noHits = el.querySelector<HTMLElement>('.ix-combobox__no-hits')!;
            // Live region toggles via tekstinnhold, ikke hidden — den forblir i
            // tilgjengelighetstreet (WCAG 4.1.3). Tom tekst skjules av CSS :empty.
            expect(noHits.textContent).toBe('Ingen treff');
            expect(noHits.hasAttribute('hidden')).toBe(false);
        });

        it('tom query viser alle igjen og tømmer no-hits', () => {
            const el = single();
            type(el, 'zzzzz');
            type(el, '');
            expect(options(el).every((o) => !o.hidden)).toBe(true);
            const noHits = el.querySelector<HTMLElement>('.ix-combobox__no-hits')!;
            expect(noHits.textContent).toBe('');
        });

        it('skjuler den tomme lista og plasserer meldingen der lista står', () => {
            const el = single();
            const listbox = el.querySelector<HTMLElement>('.ix-combobox__listbox')!;
            const noHits = el.querySelector<HTMLElement>('.ix-combobox__no-hits')!;
            type(el, 'zzzzz');
            expect(listbox.hasAttribute('data-empty')).toBe(true);
            expect(noHits.style.top).not.toBe('');
            expect(noHits.style.width).toBe(listbox.style.width);
        });

        it('viser lista igjen når søket gir treff, og når den lukkes', () => {
            const el = single();
            const listbox = el.querySelector<HTMLElement>('.ix-combobox__listbox')!;
            type(el, 'zzzzz');
            type(el, 'nor');
            expect(listbox.hasAttribute('data-empty')).toBe(false);

            type(el, 'zzzzz');
            press(el, 'Escape');
            expect(listbox.hidden).toBe(true);
            expect(listbox.hasAttribute('data-empty')).toBe(false);
        });

        it('måler lista på nytt når treffene kommer tilbake, så den vises over feltet', () => {
            const innerHeight = window.innerHeight;
            Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });
            try {
                const el = single();
                const field = el.querySelector<HTMLElement>('.ix-text-field')!;
                const listbox = el.querySelector<HTMLElement>('.ix-combobox__listbox')!;
                // Feltet står nær bunnen. Lista er 200 px høy, men 0 px mens data-empty skjuler den.
                field.getBoundingClientRect = () => ({
                    top: 700,
                    bottom: 740,
                    left: 0,
                    right: 300,
                    width: 300,
                    height: 40,
                    x: 0,
                    y: 700,
                    toJSON: () => ({}),
                });
                Object.defineProperty(listbox, 'offsetHeight', {
                    configurable: true,
                    get: () => (listbox.hasAttribute('data-empty') ? 0 : 200),
                });

                type(el, 'zzzzz');
                type(el, 'nor');
                expect(listbox.style.top).toBe(`${700 - 200 - 4}px`);
            } finally {
                Object.defineProperty(window, 'innerHeight', { value: innerHeight, configurable: true });
            }
        });

        it('setter aria-expanded="false" ved 0 treff og "true" når treffene kommer tilbake', () => {
            const el = single();
            type(el, 'zzzzz');
            expect(input(el).getAttribute('aria-expanded')).toBe('false');
            expect(input(el).hasAttribute('aria-activedescendant')).toBe(false);
            type(el, 'nor');
            expect(input(el).getAttribute('aria-expanded')).toBe('true');
        });

        it('viser «Ingen treff» igjen når lista åpnes på nytt etter Escape', () => {
            vi.useFakeTimers();
            const el = single('data-results-text="{n} alternativer"');
            const region = el.querySelector<HTMLElement>('.ix-sr-only[role="status"]')!;
            type(el, 'zzzzz');
            press(el, 'Escape');
            el.querySelector<HTMLButtonElement>('.ix-combobox__toggle')!.click();

            expect(listbox(el).hidden).toBe(false);
            expect(listbox(el).hasAttribute('data-empty')).toBe(true);
            expect(el.querySelector('.ix-combobox__no-hits')!.textContent).toBe('Ingen treff');
            expect(input(el).getAttribute('aria-expanded')).toBe('false');
            vi.advanceTimersByTime(1500);
            expect(region.textContent).toBe('Ingen treff');
            vi.useRealTimers();
        });

        it('viser deaktiverte treff og ikke «Ingen treff» når bare de treffer', () => {
            vi.useFakeTimers();
            const el = mount(`
              <ix-combobox data-no-hits-text="Ingen treff" data-results-text="{n} alternativer">
                <div class="ix-text-field"><input aria-label="Land" /></div>
                <div class="ix-combobox__listbox">
                  <div class="ix-combobox__option" data-value="47"><span class="ix-combobox__option-label">Norge</span></div>
                  <div class="ix-combobox__option" data-value="46" aria-disabled="true"><span class="ix-combobox__option-label">Sverige</span></div>
                </div>
                <div class="ix-combobox__no-hits" role="status" hidden>Ingen treff</div>
                <select data-field="native" hidden></select>
              </ix-combobox>`);
            type(el, 'sve');
            vi.advanceTimersByTime(1500);
            expect(
                options(el)
                    .filter((o) => !o.hidden)
                    .map((o) => o.getAttribute('data-value'))
            ).toEqual(['46']);
            expect(listbox(el).hasAttribute('data-empty')).toBe(false);
            expect(el.querySelector('.ix-combobox__no-hits')!.textContent).toBe('');
            expect(input(el).getAttribute('aria-expanded')).toBe('true');
            expect(el.querySelector('.ix-sr-only[role="status"]')!.textContent).toBe('1 alternativer');
            vi.useRealTimers();
        });

        it('oppdaterer meldingen når teksten byttes mens lista er åpen med 0 treff', () => {
            const el = single();
            const noHits = el.querySelector<HTMLElement>('.ix-combobox__no-hits')!;
            type(el, 'zzzzz');
            expect(noHits.textContent).toBe('Ingen treff');

            el.setAttribute('data-no-hits-text', 'No matches');
            expect(noHits.textContent).toBe('No matches');
            expect(noHits.style.top).not.toBe('');
        });
    });

    describe('single-valg', () => {
        it('velger option med Enter og lukker', () => {
            const el = single();
            press(el, 'ArrowDown'); // åpner + aktiverer første
            press(el, 'Enter');
            expect(input(el).value).toBe('Norge');
            expect(listbox(el).hidden).toBe(true);
            expect(options(el)[0].getAttribute('aria-selected')).toBe('true');
            // Single (APG): øvrige har ikke aria-selected.
            expect(options(el)[1].hasAttribute('aria-selected')).toBe(false);
        });

        it('klikk på option velger den', () => {
            const el = single();
            press(el, 'ArrowDown');
            options(el)[1].click();
            expect(input(el).value).toBe('Sverige');
        });

        it('bare én option er valgt om gangen', () => {
            const el = single();
            press(el, 'ArrowDown');
            options(el)[0].click();
            options(el)[2].click();
            const selected = options(el).filter((o) => o.getAttribute('aria-selected') === 'true');
            expect(selected).toHaveLength(1);
            expect(selected[0].getAttribute('data-value')).toBe('45');
            // Øvrige har ikke aria-selected (APG single).
            expect(options(el).filter((o) => o.hasAttribute('aria-selected'))).toHaveLength(1);
        });

        it('synker valgt verdi til skjult select', () => {
            const el = single();
            press(el, 'ArrowDown');
            options(el)[0].click();
            const sel = el.querySelector('select')!;
            expect(sel.value).toBe('47');
            expect(sel.multiple).toBe(false);
        });

        it('fyrer native change på den skjulte selecten ved valg', () => {
            const el = single();
            const sel = el.querySelector('select')!;
            const onChange = vi.fn();
            sel.addEventListener('change', onChange);
            press(el, 'ArrowDown');
            options(el)[0].click();
            expect(onChange).toHaveBeenCalledTimes(1);
            expect(sel.value).toBe('47');
        });

        it('nullstiller filteret etter valg, så lista er hel ved neste åpning', () => {
            const el = single();
            type(el, 'sver');
            expect(options(el).filter((o) => !o.hidden)).toHaveLength(1);
            options(el)[1].click();
            expect(input(el).value).toBe('Sverige');
            press(el, 'ArrowDown');
            expect(options(el).every((o) => !o.hidden)).toBe(true);
        });

        it('focus() delegerer til den synlige inputen', () => {
            const el = single();
            el.focus();
            expect(document.activeElement).toBe(input(el));
        });
    });

    describe('multi-valg + chips', () => {
        it('legger til chip ved valg og holder lista åpen', () => {
            const el = multi();
            press(el, 'ArrowDown');
            options(el)[0].click();
            const chips = el.querySelectorAll('data.ix-chip');
            expect(chips).toHaveLength(1);
            expect(chips[0].getAttribute('value')).toBe('47');
            expect(listbox(el).hidden).toBe(false);
            expect(input(el).value).toBe('');
        });

        it('lar søket stå etter valg, så flere treff kan velges etter hverandre', () => {
            const el = multi();
            type(el, 'sver');
            const treff = options(el).filter((o) => !o.hidden);
            expect(treff).toHaveLength(1);
            treff[0].click();
            expect(input(el).value).toBe('sver');
            expect(options(el).filter((o) => !o.hidden)).toEqual(treff);
            expect(listbox(el).hidden).toBe(false);
        });

        it('tømmer søket og viser alle når lista lukkes', () => {
            const el = multi();
            type(el, 'sver');
            options(el)
                .find((o) => !o.hidden)!
                .click();
            press(el, 'Escape');
            expect(input(el).value).toBe('');
            expect(options(el).every((o) => !o.hidden)).toBe(true);
        });

        it('plasserer lista på nytt når en chip legges til eller fjernes, så den ikke dekker feltet', () => {
            const el = multi();
            const field = el.querySelector<HTMLElement>('.ix-text-field')!;
            // Feltet flyttes ned når den første chipen står over det.
            field.getBoundingClientRect = () => {
                const top = el.querySelector('data.ix-chip') ? 183 : 139;
                return {
                    top,
                    bottom: top + 45,
                    left: 0,
                    right: 300,
                    width: 300,
                    height: 45,
                    x: 0,
                    y: top,
                    toJSON: () => ({}),
                };
            };
            type(el, 'sver');
            expect(listbox(el).style.top).toBe(`${139 + 45 + 4}px`);
            options(el)
                .find((o) => !o.hidden)!
                .click();
            expect(listbox(el).style.top).toBe(`${183 + 45 + 4}px`);
            el.querySelector<HTMLElement>('data.ix-chip')!.click();
            expect(listbox(el).style.top).toBe(`${139 + 45 + 4}px`);
        });

        it('chip har removable-attributt, role=button og i18n aria-label', () => {
            const el = multi();
            press(el, 'ArrowDown');
            options(el)[0].click();
            const chip = el.querySelector('data.ix-chip')!;
            expect(chip.hasAttribute('data-removable')).toBe(true);
            expect(chip.getAttribute('aria-label')).toBe('Norge, fjern');
            // Chip er en fjern-knapp, ikke en option (ligger i role=group, ikke listbox).
            expect(chip.getAttribute('role')).toBe('button');
            expect(chip.hasAttribute('aria-selected')).toBe(false);
        });

        it('chips-wrapper er role=group med i18n aria-label i multi', () => {
            const el = multi();
            const wrapper = el.querySelector('[data-field="chips"]')!;
            expect(wrapper.getAttribute('role')).toBe('group');
            expect(wrapper.getAttribute('aria-label')).toBe('Valgte alternativer');
        });

        it('klikk på chip fjerner valget', () => {
            const el = multi();
            press(el, 'ArrowDown');
            options(el)[0].click();
            el.querySelector<HTMLElement>('data.ix-chip')!.click();
            expect(el.querySelectorAll('data.ix-chip')).toHaveLength(0);
            expect(options(el)[0].getAttribute('aria-selected')).toBe('false');
        });

        it('velger flere og synker <select multiple>', () => {
            const el = multi();
            press(el, 'ArrowDown');
            options(el)[0].click();
            options(el)[2].click();
            const sel = el.querySelector('select')!;
            expect(sel.multiple).toBe(true);
            expect(
                Array.from(sel.selectedOptions)
                    .map((o) => o.value)
                    .sort()
            ).toEqual(['45', '47']);
        });

        it('re-klikk på valgt option avvelger den', () => {
            const el = multi();
            press(el, 'ArrowDown');
            options(el)[0].click();
            options(el)[0].click();
            expect(el.querySelectorAll('data.ix-chip')).toHaveLength(0);
        });

        it('kobler piltast-hint via aria-describedby til skjult element i multi', () => {
            const el = multi();
            const inp = input(el);
            const ids = (inp.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
            expect(ids.length).toBeGreaterThan(0);
            // Minst én av id-ene peker på et .ix-sr-only-element med hint-teksten.
            const hintEl = ids.map((id) => el.querySelector(`#${id}`)).find((e) => e?.textContent === 'Bruk piltast');
            expect(hintEl).toBeTruthy();
            expect(hintEl?.classList.contains('ix-sr-only')).toBe(true);
            // Ikke lenger aria-description.
            expect(inp.hasAttribute('aria-description')).toBe(false);
        });

        it('single har ingen piltast-hint', () => {
            const inp = input(single());
            const ids = (inp.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
            expect(ids.some((id) => id.includes('arrow-hint'))).toBe(false);
        });

        it('aria-describedby merges additivt med eksisterende id (jf. ix-field)', () => {
            const el = mount(`
              <ix-combobox multiple data-no-hits-text="Ingen treff" data-remove-chip-label="fjern" data-chips-label="Valgte" data-arrow-hint-text="Bruk piltast">
                <div data-field="chips"></div>
                <div class="ix-text-field">
                  <input aria-label="Land" aria-describedby="ekstern-desc" />
                  <button class="ix-combobox__toggle" aria-label="Vis alternativer"></button>
                </div>
                <div class="ix-combobox__listbox">${OPTIONS}</div>
                <select data-field="native" name="land" hidden></select>
              </ix-combobox>`);
            const ids = (input(el).getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
            // Forfatterens id bevares, og hint-id-en er lagt til.
            expect(ids).toContain('ekstern-desc');
            expect(ids.some((id) => id.includes('arrow-hint'))).toBe(true);
        });
    });

    describe('tastatur — chips-navigasjon', () => {
        it('Backspace på tom input flytter fokus til siste chip', () => {
            const el = multi();
            press(el, 'ArrowDown');
            options(el)[0].click();
            input(el).setSelectionRange(0, 0);
            press(el, 'Backspace');
            const chip = el.querySelector<HTMLElement>('data.ix-chip')!;
            expect(document.activeElement).toBe(chip);
        });

        it('Backspace på fokusert chip fjerner den', () => {
            const el = multi();
            press(el, 'ArrowDown');
            options(el)[0].click();
            const chip = el.querySelector<HTMLDataElement>('data.ix-chip')!;
            chip.focus();
            press(el, 'Backspace', chip);
            expect(el.querySelectorAll('data.ix-chip')).toHaveLength(0);
        });
    });

    describe('treff-annonsering (skjult live-region)', () => {
        function withResults(): IxCombobox {
            return mount(`
              <ix-combobox data-no-hits-text="Ingen treff" data-results-text="{n} alternativer">
                <div class="ix-text-field">
                  <input aria-label="Land" />
                  <button class="ix-combobox__toggle" aria-label="Vis alternativer"></button>
                </div>
                <div class="ix-combobox__listbox">${OPTIONS}</div>
                <div class="ix-combobox__no-hits" role="status" hidden>Ingen treff</div>
                <select data-field="native" hidden></select>
              </ix-combobox>`);
        }
        function resultsEl(el: IxCombobox): HTMLElement {
            return el.querySelector<HTMLElement>('.ix-sr-only[role="status"]')!;
        }

        it('annonserer antall treff (n>0) etter debounce', () => {
            vi.useFakeTimers();
            const el = withResults();
            type(el, 'nor'); // treffer kun Norge
            vi.advanceTimersByTime(1500);
            expect(resultsEl(el).textContent).toBe('1 alternativer');
            vi.useRealTimers();
        });

        it('annonserer ikke på nytt når antallet er uendret', () => {
            vi.useFakeTimers();
            const el = withResults();
            type(el, 'a'); // et visst antall
            vi.advanceTimersByTime(1500);
            const first = resultsEl(el).textContent;
            resultsEl(el).textContent = 'SENTINEL';
            type(el, 'a'); // samme query → samme antall, skal ikke re-annonsere
            vi.advanceTimersByTime(1500);
            expect(resultsEl(el).textContent).toBe('SENTINEL');
            expect(first).toMatch(/alternativer$/);
            vi.useRealTimers();
        });

        it('annonserer no-hits-teksten ved 0 treff etter 1400 ms, ikke før', () => {
            vi.useFakeTimers();
            const el = withResults();
            type(el, 'zzzzz');
            // 1000 ms er for tidlig: da avbryter VoiceOver meldingen med «misspelled».
            vi.advanceTimersByTime(1000);
            expect(resultsEl(el).textContent).toBe('');
            vi.advanceTimersByTime(500);
            expect(resultsEl(el).textContent).toBe('Ingen treff');
            vi.useRealTimers();
        });

        it('den synlige meldingen er skjult for skjermleseren, så den ikke leses to ganger', () => {
            const el = withResults();
            expect(el.querySelector('.ix-combobox__no-hits')!.getAttribute('aria-hidden')).toBe('true');
        });

        it('gjentar ikke «Ingen treff» for hvert tegn som fortsatt gir 0 treff', () => {
            vi.useFakeTimers();
            const el = withResults();
            type(el, 'zz');
            vi.advanceTimersByTime(1500);
            resultsEl(el).textContent = '';
            type(el, 'zzz');
            vi.advanceTimersByTime(1500);
            expect(resultsEl(el).textContent).toBe('');
            vi.useRealTimers();
        });

        it('annonserer ikke «Ingen treff» etter at en skrivefeil er rettet', () => {
            vi.useFakeTimers();
            const el = withResults();
            type(el, 'nor');
            vi.advanceTimersByTime(1500);
            expect(resultsEl(el).textContent).toBe('1 alternativer');
            type(el, 'norx');
            vi.advanceTimersByTime(500);
            type(el, 'nor');
            vi.advanceTimersByTime(1500);
            expect(resultsEl(el).textContent).toBe('1 alternativer');
            vi.useRealTimers();
        });

        it('annonserer «Ingen treff» igjen etter treff, også uten data-results-text', () => {
            vi.useFakeTimers();
            const el = single(); // ingen data-results-text
            const region = el.querySelector<HTMLElement>('.ix-sr-only[role="status"]')!;
            type(el, 'zz');
            vi.advanceTimersByTime(1500);
            expect(region.textContent).toBe('Ingen treff');
            region.textContent = '';
            type(el, 'nor');
            vi.advanceTimersByTime(1500);
            type(el, 'zz');
            vi.advanceTimersByTime(1500);
            expect(region.textContent).toBe('Ingen treff');
            vi.useRealTimers();
        });

        it('annonserer antall treff med innebygd tekst uten data-results-text', () => {
            vi.useFakeTimers();
            const el = single(); // ingen data-results-text
            type(el, 'nor');
            vi.advanceTimersByTime(1500);
            expect(el.querySelector<HTMLElement>('.ix-sr-only[role="status"]')!.textContent).toBe('1 treff');
            vi.useRealTimers();
        });
    });

    describe('aktivt element', () => {
        it('ArrowDown/Up flytter data-active og aria-activedescendant', () => {
            const el = single();
            press(el, 'ArrowDown'); // aktiverer første
            expect(options(el)[0].hasAttribute('data-active')).toBe(true);
            expect(input(el).getAttribute('aria-activedescendant')).toBe(options(el)[0].id);
            press(el, 'ArrowDown'); // andre
            expect(options(el)[1].hasAttribute('data-active')).toBe(true);
            expect(options(el)[0].hasAttribute('data-active')).toBe(false);
        });
    });

    describe('tilstand', () => {
        it('disabled speiles til input og blokkerer åpning', () => {
            const el = single('disabled');
            expect(input(el).disabled).toBe(true);
            expect(el.hasAttribute('data-disabled')).toBe(true);
            press(el, 'ArrowDown');
            expect(listbox(el).hidden).toBe(true);
        });

        it('readonly speiles til input', () => {
            const el = single('readonly');
            expect(input(el).readOnly).toBe(true);
            expect(el.hasAttribute('data-readonly')).toBe(true);
        });

        it('endring av disabled etter mount synkroniseres', () => {
            const el = single();
            el.setAttribute('disabled', '');
            expect(input(el).disabled).toBe(true);
            el.removeAttribute('disabled');
            expect(input(el).disabled).toBe(false);
        });
    });

    describe('initial-tilstand fra HTML', () => {
        it('leser aria-selected fra options ved mount (single)', () => {
            const el = mount(`
              <ix-combobox>
                <div class="ix-text-field"><input aria-label="Land" /></div>
                <div class="ix-combobox__listbox">
                  <div class="ix-combobox__option" data-value="47" aria-selected="true"><span class="ix-combobox__option-label">Norge</span></div>
                  <div class="ix-combobox__option" data-value="46"><span class="ix-combobox__option-label">Sverige</span></div>
                </div>
                <select data-field="native" hidden></select>
              </ix-combobox>`);
            expect(input(el).value).toBe('Norge');
            expect(el.querySelector('select')!.value).toBe('47');
        });

        it('rendrer chips fra initielt valgte options (multi)', () => {
            const el = mount(`
              <ix-combobox multiple>
                <div data-field="chips"></div>
                <div class="ix-text-field"><input aria-label="Land" /></div>
                <div class="ix-combobox__listbox">
                  <div class="ix-combobox__option" data-value="47" aria-selected="true"><span class="ix-combobox__option-label">Norge</span></div>
                  <div class="ix-combobox__option" data-value="46" aria-selected="true"><span class="ix-combobox__option-label">Sverige</span></div>
                </div>
                <select data-field="native" hidden></select>
              </ix-combobox>`);
            expect(el.querySelectorAll('data.ix-chip')).toHaveLength(2);
        });
    });

    describe('form-synk uten forfatter-select', () => {
        it('oppretter skjult select om den mangler', () => {
            const el = mount(`
              <ix-combobox name="land">
                <div class="ix-text-field"><input aria-label="Land" /></div>
                <div class="ix-combobox__listbox">${OPTIONS}</div>
              </ix-combobox>`);
            const sel = el.querySelector('select')!;
            expect(sel).toBeTruthy();
            expect(sel.name).toBe('land');
        });
    });

    describe('value', () => {
        it('single: gir data-value, ikke etiketten', () => {
            const el = single();
            expect(el.value).toBe('');
            options(el)[0].click();
            expect(input(el).value).toBe('Norge');
            expect(el.value).toBe('47');
        });

        it('single: setter velger option, viser etiketten og synker select uten change', () => {
            const el = single();
            const onChange = vi.fn();
            el.addEventListener('change', onChange);
            el.value = '46';
            expect(options(el)[1].getAttribute('aria-selected')).toBe('true');
            expect(options(el)[0].hasAttribute('aria-selected')).toBe(false);
            expect(input(el).value).toBe('Sverige');
            expect(el.querySelector('select')!.value).toBe('46');
            expect(onChange).not.toHaveBeenCalled();
        });

        it('single: setter nullstiller filteret, så lista stemmer med feltet', () => {
            const el = single();
            type(el, 'sver');
            press(el, 'Escape');
            el.value = '47';
            press(el, 'ArrowDown');
            expect(input(el).value).toBe('Norge');
            expect(options(el).every((o) => !o.hidden)).toBe(true);
        });

        it('single: ukjent eller tom verdi tømmer valget', () => {
            const el = single();
            el.value = '47';
            el.value = '999';
            expect(el.value).toBe('');
            expect(input(el).value).toBe('');
            expect(el.querySelector('select')!.options).toHaveLength(0);
        });

        it('multi: gir og tar en liste, og synker chips', () => {
            const el = multi();
            el.value = ['47', '45'];
            expect(el.value).toEqual(['47', '45']);
            expect(Array.from(el.querySelectorAll('data.ix-chip'), (c) => c.getAttribute('value'))).toEqual([
                '47',
                '45',
            ]);
            el.value = ['45'];
            expect(el.value).toEqual(['45']);
            expect(el.querySelectorAll('data.ix-chip')).toHaveLength(1);
        });
    });

    describe('fokus (virtual focus)', () => {
        function outsideButton(): HTMLButtonElement {
            const btn = document.createElement('button');
            btn.textContent = 'Neste';
            document.body.appendChild(btn);
            return btn;
        }

        it('listboxen er ikke et tab-stopp', () => {
            const el = single();
            expect(listbox(el).getAttribute('tabindex')).toBe('-1');
        });

        it('Tab videre etter å ha slettet verdien lukker lista', () => {
            const el = single();
            const next = outsideButton();
            input(el).focus();
            options(el)[0].click(); // velg Norge, lista lukkes
            type(el, ''); // slett verdien → lista åpnes
            expect(listbox(el).hidden).toBe(false);
            next.focus(); // Tab videre
            expect(listbox(el).hidden).toBe(true);
            expect(input(el).getAttribute('aria-expanded')).toBe('false');
        });

        it('fokus til toggle eller chip inni komponenten holder lista åpen', () => {
            const el = multi();
            input(el).focus();
            press(el, 'ArrowDown');
            options(el)[0].click();
            const chip = el.querySelector<HTMLElement>('data.ix-chip')!;
            chip.focus();
            expect(listbox(el).hidden).toBe(false);
            el.querySelector<HTMLButtonElement>('.ix-combobox__toggle')!.focus();
            expect(listbox(el).hidden).toBe(false);
        });

        it('focusout uten relatedTarget lukker bare om fokus ikke er i komponenten', () => {
            // Ikke requestAnimationFrame: lista sjekker posisjonen hver frame mens den er åpen.
            vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
            try {
                const el = single();
                input(el).focus();
                press(el, 'ArrowDown');
                // Fokus blir i inputen (f.eks. bytte av fane): lista forblir åpen.
                input(el).dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
                vi.runAllTimers();
                expect(listbox(el).hidden).toBe(false);
                // Fokus til body (klikk på ikke-fokuserbart sted utenfor): lukk.
                input(el).blur();
                vi.runAllTimers();
                expect(listbox(el).hidden).toBe(true);
            } finally {
                vi.useRealTimers();
            }
        });

        it('mousedown i lista, på toggle og chips flytter ikke fokus fra inputen', () => {
            const el = multi();
            press(el, 'ArrowDown');
            options(el)[0].click();
            const targets = [
                options(el)[1],
                listbox(el),
                el.querySelector<HTMLElement>('.ix-combobox__toggle')!,
                el.querySelector<HTMLElement>('data.ix-chip')!,
            ];
            for (const target of targets) {
                const ev = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
                target.dispatchEvent(ev);
                expect(ev.defaultPrevented).toBe(true);
            }
            // Inputen selv skal fortsatt kunne få markør ved klikk.
            const onInput = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
            input(el).dispatchEvent(onInput);
            expect(onInput.defaultPrevented).toBe(false);
        });

        it('fokus i lista sendes tilbake til inputen, og Enter velger', () => {
            const el = single();
            press(el, 'ArrowDown');
            listbox(el).focus();
            expect(document.activeElement).toBe(input(el));
            expect(listbox(el).hidden).toBe(false);
            press(el, 'ArrowDown');
            expect(input(el).getAttribute('aria-activedescendant')).toBe(options(el)[1].id);
            press(el, 'Enter');
            expect(input(el).value).toBe('Sverige');
        });
    });

    describe('opprydding', () => {
        it('fjerner document-lyttere ved disconnect', () => {
            const el = single();
            press(el, 'ArrowDown');
            el.remove();
            // Etter fjerning skal pointerdown ikke kaste eller ha effekt.
            expect(() => document.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))).not.toThrow();
        });

        it('fjerner fokus- og mousedown-lyttere ved disconnect', () => {
            const el = single();
            const inp = input(el);
            const lb = listbox(el);
            el.remove();
            const ev = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
            lb.dispatchEvent(ev);
            expect(ev.defaultPrevented).toBe(false);
            expect(() => inp.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))).not.toThrow();
        });

        it('remount fungerer uten dobbel-oppsett', () => {
            const el = single();
            const parent = el.parentElement!;
            el.remove();
            parent.appendChild(el);
            press(el, 'ArrowDown');
            expect(listbox(el).hidden).toBe(false);
        });
    });

    describe('dev-warnings', () => {
        it('advarer når input mangler', () => {
            const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
            mount(`<ix-combobox><div class="ix-combobox__listbox"></div></ix-combobox>`);
            expect(spy).toHaveBeenCalled();
            spy.mockRestore();
        });
    });

    describe('innebygde tekster', () => {
        // Ingen tekster fra konsumenten: alt kommer fra komponenten, på språket fra nærmeste lang.
        function bare(lang?: string, multiple = false): IxCombobox {
            const attrs = multiple ? 'multiple' : '';
            const wrapper = document.createElement('div');
            if (lang) wrapper.lang = lang;
            wrapper.innerHTML = `
              <ix-combobox ${attrs}>
                ${multiple ? '<div data-field="chips"></div>' : ''}
                <div class="ix-text-field">
                  <input aria-label="Land" />
                  <button class="ix-combobox__toggle"></button>
                </div>
                <div class="ix-combobox__listbox">${OPTIONS}</div>
                <div class="ix-combobox__no-hits" role="status"></div>
                <select data-field="native" hidden></select>
              </ix-combobox>`;
            document.body.appendChild(wrapper);
            return wrapper.querySelector('ix-combobox')!;
        }
        const toggleOf = (el: IxCombobox) => el.querySelector('.ix-combobox__toggle')!;
        const chipsOf = (el: IxCombobox) => el.querySelector('[data-field="chips"]')!;
        const noHitsOf = (el: IxCombobox) => el.querySelector('.ix-combobox__no-hits')!;
        const hintOf = (el: IxCombobox) => el.querySelector(`#${input(el).getAttribute('aria-describedby')}`)!;

        function pick(el: IxCombobox): Element {
            press(el, 'ArrowDown');
            options(el)[0].click();
            return el.querySelector('data.ix-chip')!;
        }

        it('bruker bokmål uten lang', () => {
            const el = bare(undefined, true);
            expect(toggleOf(el).getAttribute('aria-label')).toBe('Vis alternativer');
            expect(chipsOf(el).getAttribute('aria-label')).toBe('Valgte alternativer');
            expect(hintOf(el).textContent).toBe('Bruk piltastene for å navigere mellom valgte alternativer');
            expect(pick(el).getAttribute('aria-label')).toBe('Norge, fjern');
            type(el, 'zzz');
            expect(noHitsOf(el).textContent).toBe('Ingen treff');
        });

        it('bruker nynorsk fra nærmeste lang', () => {
            const el = bare('nn', true);
            expect(toggleOf(el).getAttribute('aria-label')).toBe('Vis alternativ');
            expect(chipsOf(el).getAttribute('aria-label')).toBe('Valde alternativ');
            expect(hintOf(el).textContent).toBe('Bruk piltastane for å navigere mellom valde alternativ');
            expect(pick(el).getAttribute('aria-label')).toBe('Norge, fjern');
        });

        it('bruker engelsk fra nærmeste lang', () => {
            const el = bare('en', true);
            expect(toggleOf(el).getAttribute('aria-label')).toBe('Show options');
            expect(chipsOf(el).getAttribute('aria-label')).toBe('Selected options');
            expect(hintOf(el).textContent).toBe('Use the arrow keys to move between selected options');
            expect(pick(el).getAttribute('aria-label')).toBe('Norge, remove');
            type(el, 'zzz');
            expect(noHitsOf(el).textContent).toBe('No matches');
        });

        it('annonserer antall treff på språket', () => {
            vi.useFakeTimers();
            const el = bare('en');
            type(el, 'a');
            vi.advanceTimersByTime(1500);
            expect(el.querySelector('.ix-sr-only[role="status"]')!.textContent).toBe('2 matches');
            type(el, 'nor');
            vi.advanceTimersByTime(1500);
            expect(el.querySelector('.ix-sr-only[role="status"]')!.textContent).toBe('1 match');
            vi.useRealTimers();
        });

        it('overstyringene vinner, og remove-suffikset beholder formen «Norge, fjern»', () => {
            const el = multi();
            expect(chipsOf(el).getAttribute('aria-label')).toBe('Valgte alternativer');
            expect(hintOf(el).textContent).toBe('Bruk piltast');
            expect(pick(el).getAttribute('aria-label')).toBe('Norge, fjern');
            expect(toggleOf(el).getAttribute('aria-label')).toBe('Vis alternativer');
        });

        it('bytter språk når lang settes på komboboksen', () => {
            const el = bare(undefined, true);
            pick(el);
            el.setAttribute('lang', 'en');
            expect(toggleOf(el).getAttribute('aria-label')).toBe('Show options');
            expect(chipsOf(el).getAttribute('aria-label')).toBe('Selected options');
            expect(el.querySelector('data.ix-chip')!.getAttribute('aria-label')).toBe('Norge, remove');
        });

        it('oppdaterer chip-labelen når overstyringen settes etterpå', () => {
            const el = bare(undefined, true);
            const chip = pick(el);
            el.setAttribute('data-remove-chip-label', 'fjern');
            expect(chip.getAttribute('aria-label')).toBe('Norge, fjern');
        });

        it('rører ikke en aria-label forfatteren har satt på toggle', () => {
            const el = single();
            el.setAttribute('lang', 'en');
            expect(toggleOf(el).getAttribute('aria-label')).toBe('Vis alternativer');
        });
    });
});
