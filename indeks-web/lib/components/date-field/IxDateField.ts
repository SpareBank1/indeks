/**
 * IxDateField — datofelt: formatert tekst-input (dd.mm.åååå) + kalender.
 *
 * ## Designfilosofi
 *
 * Hybrid av to mønstre. `ix-date-field` ligger NØSTET inne i `ix-field` (som
 * `ix-combobox`), og `ix-field` gjør ARIA-limet: kobler label↔input,
 * aria-describedby, feilmelding, OG formateringen (`data-format="date"` →
 * normaliserer til dd.mm.åååå på blur; brukeren kan taste `1.1.2026` like gjerne
 * som `01.01.2026`). `ix-date-field` dupliserer ingenting av dette. Dens ENESTE
 * jobb er å gjøre feltet til et datofelt:
 *
 *   1. GENERERE to instrumentelle elementer inn i `.ix-text-field` (idempotent):
 *      - `.ix-date-field__toggle`  kalenderknapp (CSS gir ikonet)
 *      - `.ix-date-field__native`  overlagt gjennomsiktig `<input type="date">`
 *        som bærer ISO-verdien, gir min/max-validering og åpner OS-kalenderen
 *   2. To-veis synk mellom den synlige dd.mm.åååå-inputen og den native ISO-inputen.
 *   3. Speile min/max/disabled/readonly ned til den native inputen.
 *   4. Knapp-klikk åpner en kalender, se «Velger» under.
 *
 * ## Velger
 *
 * `data-picker` styrer hvilken kalender knappen åpner:
 *   - `auto` (standard): `<ix-calendar>` i en popup når pekeren er presis og
 *     skjermen er minst 768 px bred, ellers nettleserens egen velger. Telefoner
 *     og smale vinduer, også 400 % zoom, får nettleserens.
 *   - `native`: alltid nettleserens. Knapp-klikk → `showPicker()`, og på touch
 *     treffer et trykk den gjennomsiktige native-inputen over knappen.
 *   - `calendar`: alltid `<ix-calendar>`.
 *
 * Popupen er en ikke-modal `role="dialog"` som lukkes med Escape, klikk utenfor,
 * når fokus forlater feltet og når en dato velges. Fokus går da tilbake til
 * knappen. `min`, `max`, `data-disabled-dates` og kalenderens tekstattributter
 * (`data-prev-label` osv.) settes på `ix-date-field` og sendes videre.
 *
 * ## Tekster
 *
 * Knappen og popupen har innebygde navn på bokmål, nynorsk og engelsk ut fra
 * nærmeste `lang`. `data-open-label` og `data-dialog-label` overstyrer dem.
 *
 * ## Verdi-kontrakt
 *
 * Utad er verdien ISO (`åååå-mm-dd`): den native inputen bærer den, `change`
 * emitter den, og `name` settes på den native inputen så form-innsending gir ISO.
 * Den synlige inputen viser `dd.mm.åååå` og har bevisst INGEN `name` (ville
 * kollidert med ix-field sin formaterings-speiling ved innsending).
 *
 * ## Delelementer (light DOM)
 *   - .ix-text-field > input               → synlig dd.mm.åååå-input (forfatteren)
 *   - .ix-date-field__toggle               → kalenderknapp (WC genererer)
 *   - .ix-date-field__native (input[date]) → skjult ISO-input (WC genererer)
 *
 * @example
 * <ix-field>
 *   <label>Fødselsdato</label>
 *   <span data-field="description">dd.mm.åååå</span>
 *   <ix-date-field name="fodt">
 *     <div class="ix-text-field">
 *       <input inputmode="numeric" data-format="date" />
 *     </div>
 *   </ix-date-field>
 *   <span data-field="error"></span>
 * </ix-field>
 */

import { isoFromDate } from '../field/formats.js';
import { createTexts } from '@sb1/indeks-locale';
import { localizedText } from '../../utils/locale.js';
import { activeElementOf, isEventInside } from '../../utils/root.js';

const TEXTS = createTexts({
    open: { nb: 'Åpne kalender', nn: 'Opne kalender', en: 'Open calendar' },
    dialog: { nb: 'Velg dato', nn: 'Vel dato', en: 'Choose date' },
});

/** Presis peker og bred nok skjerm. Samme grense som --ix-breakpoint-sm. */
const CALENDAR_QUERY = '(pointer: fine) and (min-width: 768px)';

/** Attributter på ix-date-field som sendes videre til kalenderen. */
const CALENDAR_ATTRIBUTES = [
    'min',
    'max',
    'data-disabled-dates',
    'data-prev-label',
    'data-next-label',
    'data-month-label',
    'data-year-label',
    'data-today-label',
];

const ISO_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

let popupCounter = 0;

// Enkel touch-plattform-sniff (samme idé som ix-combobox): på touch skjuler vi
// kalenderknappen fra skjermleser — den gjennomsiktige native-inputen over
// knappen er primærmekanismen der, og en swipe skal ikke treffe to mål.
const IS_TOUCH = typeof navigator !== 'undefined' && /iphone|ipad|ipod|android/i.test(navigator.userAgent);

// ── Rene konverteringer mellom ISO (åååå-mm-dd) og siffer (ddmmyyyy) ─────────
//
// Synlig → ISO går via `isoFromDate` (delt med ix-field sin dato-formatter), som
// er skilletegn-bevisst og godtar `1.1.2026`. ISO → synlig bruker de faste
// digit-helperne under, siden en gyldig ISO-verdi alltid er nullutfylt 8 sifre.

// ISO åååå-mm-dd → 8 siffer ddmmyyyy. Alt annet → ''.
function digitsFromIso(iso: string): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!match) return '';
    const [, year, month, day] = match;
    return `${day}${month}${year}`;
}

// 8 siffer ddmmyyyy → visning dd.mm.åååå. Kun for komplette datoer.
function displayFromDigits(digits: string): string {
    return `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4, 8)}`;
}

export class IxDateField extends HTMLElement {
    // Cachede delelementer
    private _input: HTMLInputElement | null = null;
    private _toggle: HTMLButtonElement | null = null;
    private _native: HTMLInputElement | null = null;

    // Guard mot event-løkke mellom synlig og native input.
    private _syncing = false;
    // Siste ISO-verdi vi emitterte, for å unngå duplikate 'change'.
    private _lastEmitted = '';

    // Cleanup-referanser
    private _onVisibleInput: (() => void) | null = null;
    private _onNativeInput: ((e: Event) => void) | null = null;
    private _onToggleClick: (() => void) | null = null;

    // Kalendermodus
    private _mode: 'native' | 'calendar' = 'native';
    private _media: MediaQueryList | null = null;
    private _popup: HTMLDivElement | null = null;
    private _focusoutTimer: ReturnType<typeof setTimeout> | null = null;
    private _onMediaChange = (): void => this._syncMode();
    private _onDocPointer = (e: Event): void => {
        if (!isEventInside(this, e)) this._closeCalendar(false);
    };
    private _onReposition = (): void => this._positionPopup();
    private _onFocusout = (): void => {
        if (this._focusoutTimer) clearTimeout(this._focusoutTimer);
        this._focusoutTimer = setTimeout(() => {
            this._focusoutTimer = null;
            if (this.isConnected && !this.contains(activeElementOf(this))) this._closeCalendar(false);
        }, 0);
    };
    private _onPopupKeydown = (e: KeyboardEvent): void => {
        if (e.key !== 'Escape') return;
        // Stoppes, så en modal rundt feltet ikke lukkes samtidig.
        e.preventDefault();
        e.stopPropagation();
        this._closeCalendar(true);
    };
    private _onCalendarChange = (e: Event): void => {
        // Kalenderens change har detail.value. Host sender sin egen, som før.
        e.stopPropagation();
        const iso = (e as CustomEvent<{ value: string }>).detail?.value;
        if (!iso || !this._native) return;
        this._native.value = iso;
        this._syncVisibleFromNative();
        this._closeCalendar(true);
    };

    static get observedAttributes(): string[] {
        return [
            'disabled',
            'readonly',
            'value',
            'name',
            'lang',
            'data-picker',
            'data-open-label',
            'data-dialog-label',
            ...CALENDAR_ATTRIBUTES,
        ];
    }

    /** Om knappen åpner `<ix-calendar>` (`calendar`) eller nettleserens velger (`native`). */
    get picker(): 'native' | 'calendar' {
        return this._mode;
    }

    connectedCallback(): void {
        this._wire();
    }

    disconnectedCallback(): void {
        if (this._input && this._onVisibleInput) this._input.removeEventListener('input', this._onVisibleInput);
        if (this._native && this._onNativeInput) {
            this._native.removeEventListener('input', this._onNativeInput);
            this._native.removeEventListener('change', this._onNativeInput);
        }
        if (this._toggle && this._onToggleClick) this._toggle.removeEventListener('click', this._onToggleClick);
        this._media?.removeEventListener('change', this._onMediaChange);
        this._media = null;
        this.removeEventListener('focusout', this._onFocusout);
        this._removeOpenListeners();
        if (this._focusoutTimer) {
            clearTimeout(this._focusoutTimer);
            this._focusoutTimer = null;
        }
        this._popup?.remove();
        this._popup = null;

        this._onVisibleInput = null;
        this._onNativeInput = null;
        this._onToggleClick = null;
        this._input = null;
        this._toggle = null;
        this._native = null;
    }

    attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void {
        if (!this.isConnected) return;
        if (name === 'min' || name === 'max' || name === 'disabled' || name === 'readonly') {
            this._syncControlState();
            if (name === 'disabled' || name === 'readonly') this._closeCalendar(false);
        } else if (name === 'name') {
            if (this._native) this._native.name = newValue ?? '';
        } else if (name === 'data-open-label' || name === 'data-dialog-label' || name === 'lang') {
            this._syncToggleLabel();
        } else if (name === 'value') {
            this._seedFromIso(newValue ?? '');
        } else if (name === 'data-picker') {
            this._syncMode();
        }
        if (CALENDAR_ATTRIBUTES.includes(name)) this._syncCalendarAttributes();
    }

    // ── Oppkobling ────────────────────────────────────────────────────────────

    private _wire(): void {
        const field = this.querySelector<HTMLElement>('.ix-text-field');
        if (!field) {
            if (import.meta.env.DEV) {
                console.warn('[ix-date-field] Mangler .ix-text-field med <input>. Komponenten er ikke aktiv.');
            }
            return;
        }

        // Synlig input = første input i feltet som IKKE er vår genererte native.
        this._input = field.querySelector<HTMLInputElement>('input:not(.ix-date-field__native)');
        if (!this._input) {
            if (import.meta.env.DEV) {
                console.warn('[ix-date-field] Fant ingen synlig <input> i .ix-text-field. Komponenten er ikke aktiv.');
            }
            return;
        }

        // ── Generer native ISO-input (idempotent) ──
        this._native = field.querySelector<HTMLInputElement>('input.ix-date-field__native');
        if (!this._native) {
            const native = document.createElement('input');
            native.type = 'date';
            native.className = 'ix-date-field__native';
            native.tabIndex = -1;
            native.setAttribute('aria-hidden', 'true');
            field.appendChild(native);
            this._native = native;
        }

        // ── Generer kalenderknapp (idempotent) ──
        this._toggle = field.querySelector<HTMLButtonElement>('button.ix-date-field__toggle');
        if (!this._toggle) {
            const toggle = document.createElement('button');
            toggle.type = 'button';
            toggle.className = 'ix-date-field__toggle';
            // tabIndex styres i _syncToggleLabel: tabbar på desktop (tastaturets
            // vei til kalenderen), men -1 på touch der knappen er aria-hidden.
            // Sett inn FØR native slik at native (høyere z-index) overlapper knappen
            // og fanger tap på mobil.
            field.insertBefore(toggle, this._native);
            this._toggle = toggle;
        }

        // Form-innsending går via native (ISO). Les name fra host; flytt et
        // eventuelt name fra den synlige inputen til native og fjern det fra
        // synlig, så vi ikke sender dd.mm.åååå ved innsending.
        const hostName = this.getAttribute('name');
        const visibleName = this._input.getAttribute('name');
        const name = hostName ?? visibleName ?? '';
        if (name) this._native.name = name;
        if (visibleName) this._input.removeAttribute('name');

        this._media = typeof window.matchMedia === 'function' ? window.matchMedia(CALENDAR_QUERY) : null;
        this._media?.addEventListener('change', this._onMediaChange);
        this._syncMode();
        this._syncToggleLabel();
        this._syncControlState();
        this.addEventListener('focusout', this._onFocusout);

        // ── Event-lyttere ──
        this._onVisibleInput = () => this._handleVisibleInput();
        this._input.addEventListener('input', this._onVisibleInput);

        this._onNativeInput = (e: Event) => this._handleNativeInput(e);
        this._native.addEventListener('input', this._onNativeInput);
        this._native.addEventListener('change', this._onNativeInput);

        this._onToggleClick = () => this._openPicker();
        this._toggle.addEventListener('click', this._onToggleClick);

        // ── Initial seed ──
        const initialIso = this.getAttribute('value');
        if (initialIso) {
            this._seedFromIso(initialIso);
        } else if (this._input.value) {
            // Synlig felt hadde en verdi i markup — utled ISO til native.
            this._syncing = true;
            this._native.value = isoFromDate(this._input.value);
            this._syncing = false;
        }
        this._lastEmitted = this._native.value;
    }

    // ── Synk: synlig (dd.mm.åååå) → native (ISO) ────────────────────────────
    private _handleVisibleInput(): void {
        if (this._syncing || !this._input || !this._native) return;
        // Skilletegn-bevisst: `isoFromDate` tolker det tastede punktumet som
        // segment-grense og godtar `1.1.2026`. ISO-sannheten holdes oppdatert per
        // tastetrykk selv om den synlige teksten først normaliseres ved blur.
        this._syncing = true;
        this._native.value = isoFromDate(this._input.value);
        this._syncing = false;
        this._emitIfChanged();
    }

    // ── Synk: native (ISO) → synlig (dd.mm.åååå) ────────────────────────────
    private _handleNativeInput(e: Event): void {
        // Den native inputens egen change/input bobler til host. Stopp den, så
        // host kun emitter vår normaliserte CustomEvent('change') med ISO.
        e.stopPropagation();
        if (this._syncing) return;
        this._syncVisibleFromNative();
    }

    private _syncVisibleFromNative(): void {
        if (!this._input || !this._native) return;
        const digits = digitsFromIso(this._native.value);
        this._syncing = true;
        this._input.value = digits ? displayFromDigits(digits) : '';
        // La ix-field sin formatter og React sin input-lytter reagere.
        // Guardet av _syncing, så vår egen synlige input-lytter løper ikke.
        this._input.dispatchEvent(new Event('input', { bubbles: true }));
        this._syncing = false;
        this._emitIfChanged();
    }

    private _emitIfChanged(): void {
        const iso = this._native?.value ?? '';
        if (iso === this._lastEmitted) return;
        this._lastEmitted = iso;
        this.dispatchEvent(new CustomEvent('change', { bubbles: true }));
    }

    // Sett ISO på native og speil til synlig (guardet). Emitter ved endring.
    private _seedFromIso(iso: string): void {
        if (!this._native || !this._input) return;
        this._syncing = true;
        this._native.value = iso;
        const digits = digitsFromIso(this._native.value);
        this._input.value = digits ? displayFromDigits(digits) : '';
        this._syncing = false;
        this._emitIfChanged();
    }

    private _openPicker(): void {
        if (this._mode === 'calendar') {
            if (this._popup && !this._popup.hidden) this._closeCalendar(true);
            else this._openCalendar();
            return;
        }
        // showPicker() finnes ikke på hele browserslist (Safari 15.4 / Firefox 100).
        // Der den mangler ligger den gjennomsiktige native-inputen uansett over
        // knappen, så et tap/klikk åpner OS-kalenderen direkte.
        try {
            this._native?.showPicker();
        } catch {
            /* showPicker ikke støttet — native overlay dekker peker-interaksjon */
        }
    }

    // ── Kalenderpopup ─────────────────────────────────────────────────────────

    private _openCalendar(): void {
        if (!this._native || !this._toggle || this.hasAttribute('disabled') || this.hasAttribute('readonly')) return;

        if (!this._popup) {
            const popup = document.createElement('div');
            popup.className = 'ix-date-field__popup';
            popup.id = `ix-date-field-popup-${++popupCounter}`;
            popup.setAttribute('role', 'dialog');
            popup.hidden = true;
            popup.addEventListener('keydown', this._onPopupKeydown);
            popup.addEventListener('change', this._onCalendarChange);
            this.append(popup);
            this._popup = popup;
            this._toggle.setAttribute('aria-controls', popup.id);
        }

        // Ny kalender for hver åpning, så den starter på valgt dato eller i dag.
        const calendar = document.createElement('ix-calendar');
        const iso = this._native.value;
        if (ISO_PATTERN.test(iso)) calendar.setAttribute('value', iso);
        this._popup.replaceChildren(calendar);
        this._syncCalendarAttributes();
        this._syncToggleLabel();

        this._popup.hidden = false;
        this._toggle.setAttribute('aria-expanded', 'true');
        this._positionPopup();
        document.addEventListener('pointerdown', this._onDocPointer, true);
        window.addEventListener('scroll', this._onReposition, true);
        window.addEventListener('resize', this._onReposition);
        calendar.focus();
    }

    private _closeCalendar(returnFocus: boolean): void {
        if (!this._popup || this._popup.hidden) return;
        this._popup.hidden = true;
        this._toggle?.setAttribute('aria-expanded', 'false');
        this._removeOpenListeners();
        if (returnFocus) this._toggle?.focus();
    }

    private _removeOpenListeners(): void {
        document.removeEventListener('pointerdown', this._onDocPointer, true);
        window.removeEventListener('scroll', this._onReposition, true);
        window.removeEventListener('resize', this._onReposition);
    }

    private _syncCalendarAttributes(): void {
        const calendar = this._popup?.querySelector('ix-calendar');
        if (!calendar) return;
        for (const name of CALENDAR_ATTRIBUTES) {
            const value = this.getAttribute(name);
            if (value === null) calendar.removeAttribute(name);
            else calendar.setAttribute(name, value);
        }
    }

    // Under feltet, eller over hvis det er mer plass der. Venstrekanten følger
    // feltet, men popupen skyves inn hvis den ellers går ut av vinduet.
    private _positionPopup(): void {
        const popup = this._popup;
        const field = this._input?.parentElement;
        if (!popup || popup.hidden || !field) return;
        const rect = field.getBoundingClientRect();
        const gap = 4;
        const margin = 8;
        const width = popup.offsetWidth;
        const height = popup.offsetHeight;
        const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
        const viewportHeight = window.innerHeight;

        const left = Math.max(margin, Math.min(rect.left, viewportWidth - width - margin));
        const spaceBelow = viewportHeight - rect.bottom;
        const flipUp = height + gap > spaceBelow && rect.top > spaceBelow;
        const top = flipUp ? Math.max(margin, rect.top - height - gap) : rect.bottom + gap;

        popup.style.left = `${left}px`;
        popup.style.top = `${top}px`;
    }

    // ── Tilstand ──────────────────────────────────────────────────────────────

    private _syncMode(): void {
        const picker = this.getAttribute('data-picker');
        this._mode =
            picker === 'calendar' || (picker !== 'native' && this._media?.matches) ? 'calendar' : 'native';
        // På touch med nettleserens velger fanger den gjennomsiktige native-inputen
        // trykket og åpner OS-velgeren direkte. Ellers slipper den pekeren gjennom
        // til knappen (pointer-events: none), som åpner kalenderen eller kaller
        // showPicker(). Firefox åpner ikke kalenderen ved klikk i en usynlig date-input.
        const nativeOverlay = IS_TOUCH && this._mode === 'native';
        this.toggleAttribute('data-touch', nativeOverlay);
        if (this._toggle) {
            // Der native-trykket er primært, skjules knappen for skjermleser og tas
            // ut av tab-rekkefølgen. Ellers er den tastaturets vei inn i kalenderen.
            if (nativeOverlay) {
                this._toggle.setAttribute('aria-hidden', 'true');
                this._toggle.tabIndex = -1;
            } else {
                this._toggle.removeAttribute('aria-hidden');
                this._toggle.tabIndex = 0;
            }
            if (this._mode === 'calendar') {
                this._toggle.setAttribute('aria-haspopup', 'dialog');
                this._toggle.setAttribute('aria-expanded', String(Boolean(this._popup && !this._popup.hidden)));
            } else {
                this._toggle.removeAttribute('aria-haspopup');
                this._toggle.removeAttribute('aria-expanded');
                this._closeCalendar(false);
            }
        }
    }

    private _syncControlState(): void {
        if (!this._native) return;
        this._native.min = this.getAttribute('min') ?? '';
        this._native.max = this.getAttribute('max') ?? '';
        this._native.disabled = this.hasAttribute('disabled');
        this._native.readOnly = this.hasAttribute('readonly');
    }

    private _syncToggleLabel(): void {
        this._toggle?.setAttribute('aria-label', localizedText(this, 'data-open-label', TEXTS, 'open'));
        this._popup?.setAttribute('aria-label', localizedText(this, 'data-dialog-label', TEXTS, 'dialog'));
    }
}
