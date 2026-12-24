/**
 * IxCombobox — ARIA-lim for en søkbar select med single- og multiselect.
 *
 * ## Designfilosofi
 *
 * Komponenten erstatter ingen native elementer. Forfatteren skriver <input>,
 * en options-liste og en skjult <select> i light DOM inni <ix-combobox>.
 * Komponentens jobb er å koble dem sammen med korrekt combobox/listbox-ARIA,
 * håndtere tastatur og filtrering, posisjonere lista, og synkronisere valgte
 * verdier til den skjulte <select> for form-innsending.
 *
 * ## Virtual focus
 *
 * DOM-fokus blir ALLTID på <input>. Aktivt listeelement spores med
 * `aria-activedescendant` som peker på option-ens id — fokus flyttes aldri
 * fysisk inn i lista. Dette lar brukeren skrive og pil-navigere samtidig, og
 * er den enkeltbeslutningen hjemmelagde comboboxer oftest bommer på.
 *
 * Det betyr også: listboxen har tabindex="-1" (en scrollbar boks er ellers et
 * tab-stopp i Chrome/Firefox), mousedown i lista/toggle/chips har
 * preventDefault (klikk og scroll flytter ikke fokus), og havner fokus likevel
 * i lista, sendes det tilbake til inputen. Lista lukkes når fokus forlater
 * komponenten.
 *
 * ## Single vs. multi
 *
 * `multiple` (attributt på host) bytter oppførsel — ikke to komponenter:
 *   - Single: valg setter input.value = label, lukker lista, synker én <option>.
 *   - Multi:  valg legges i et sett, lista holdes åpen, søket står til lista
 *             lukkes, og en <data class="ix-chip" data-removable> rendres i
 *             chips-wrapperen.
 *             Chips nås med piltast (radiogruppe-modell), ikke egne tab-stopp.
 *
 * ## Posisjonering
 *
 * Lista posisjoneres manuelt med getBoundingClientRect + viewport-clamp (samme
 * grep som tooltip.ts) — position: fixed, flip over feltet ved plassmangel.
 * INGEN popover-API og INGEN avhengigheter: indeks-web er dependency-fritt og
 * bundles til CDN, og manuell posisjonering fungerer på hele browserslist.
 *
 * ## Delelementer (data-field / klasse i light DOM)
 *   - .ix-text-field > input           → combobox-input
 *   - .ix-combobox__toggle             → chevron-knapp (åpne/lukke)
 *   - .ix-combobox__listbox            → listbox-panel
 *   - .ix-combobox__option[data-value] → alternativer
 *   - .ix-combobox__no-hits            → melding ved 0 treff (role="status")
 *   - [data-field="chips"]             → chips-wrapper (kun multi)
 *   - [data-field="native"] (select)   → skjult select for form-synk
 *
 * @example Single
 * <ix-combobox data-no-hits-text="Ingen treff">
 *   <div class="ix-text-field">
 *     <input placeholder="Søk …" />
 *     <button class="ix-combobox__toggle"></button>
 *   </div>
 *   <div class="ix-combobox__listbox">
 *     <div class="ix-combobox__option" data-value="47">
 *       <span class="ix-combobox__option-check" aria-hidden="true"></span>
 *       <span class="ix-combobox__option-label">Norge</span>
 *     </div>
 *   </div>
 *   <div class="ix-combobox__no-hits" role="status" hidden>Ingen treff</div>
 *   <select data-field="native" hidden></select>
 * </ix-combobox>
 */

import { createTexts, resolveLocale } from '@sb1/indeks-locale';
import { localizedText } from '../../utils/locale.js';
import { activeElementOf, isEventInside } from '../../utils/root.js';

const TEXTS = createTexts({
    noHits: { nb: 'Ingen treff', nn: 'Ingen treff', en: 'No matches' },
    toggle: { nb: 'Vis alternativer', nn: 'Vis alternativ', en: 'Show options' },
    chips: { nb: 'Valgte alternativer', nn: 'Valde alternativ', en: 'Selected options' },
    arrowHint: {
        nb: 'Bruk piltastene for å navigere mellom valgte alternativer',
        nn: 'Bruk piltastane for å navigere mellom valde alternativ',
        en: 'Use the arrow keys to move between selected options',
    },
    removeChip: { nb: 'fjern', nn: 'fjern', en: 'remove' },
    results: {
        nb: (n: number) => `${n} treff`,
        nn: (n: number) => `${n} treff`,
        en: (n: number) => (n === 1 ? '1 match' : `${n} matches`),
    },
});

// Modul-teller for stabile, unike IDer på tvers av instanser.
let comboboxCounter = 0;

// Locale-bevisst matcher: sensitivity 'base' ignorerer store/små bokstaver og
// aksenter, men håndterer norsk æ/ø/å korrekt.
const COLLATOR = new Intl.Collator('no', { sensitivity: 'base', usage: 'search' });

// Ventetid før antall treff eller «Ingen treff» annonseres. Kortere enn dette, og
// VoiceOver avbryter meldingen med ekkoet av ordet, eller med «misspelled» når
// søket ikke er et ord (testet med 250 og 1000 ms). Samme verdi som standarden i
// GOV.UK sin accessible-autocomplete.
const ANNOUNCE_DELAY_MS = 1400;

// Enkel touch-plattform-sniff (samme idé som u-combobox): skjul clear/toggle fra
// skjermleser på mobil så swipe-navigasjon ikke lukker lista utilsiktet.
const IS_TOUCH = typeof navigator !== 'undefined' && /iphone|ipad|ipod|android/i.test(navigator.userAgent);

export class IxCombobox extends HTMLElement {
    private _instanceId = 0;

    // Cachede delelementer
    private _input: HTMLInputElement | null = null;
    private _listbox: HTMLElement | null = null;
    private _toggle: HTMLButtonElement | null = null;
    private _chips: HTMLElement | null = null;
    private _noHits: HTMLElement | null = null;
    private _noHitsText = '';
    private _select: HTMLSelectElement | null = null;

    // WC-eide skjulte a11y-elementer (light DOM, class="ix-sr-only")
    private _arrowHint: HTMLElement | null = null;
    private _results: HTMLElement | null = null;
    private _lastAnnouncedCount = -1;
    private _announceTimer: ReturnType<typeof setTimeout> | null = null;

    // Aktivt element (virtual focus)
    private _activeOption: HTMLElement | null = null;

    // Cleanup-referanser
    private _onInput: ((e: Event) => void) | null = null;
    private _onKeydown: ((e: KeyboardEvent) => void) | null = null;
    private _onFocusin: ((e: FocusEvent) => void) | null = null;
    private _onFocusout: ((e: FocusEvent) => void) | null = null;
    private _onMousedown: ((e: MouseEvent) => void) | null = null;
    private _focusoutTimer: ReturnType<typeof setTimeout> | null = null;
    private _onClick: ((e: MouseEvent) => void) | null = null;
    private _onDocPointer: ((e: Event) => void) | null = null;
    private _followFrame: number | null = null;
    private _placedFor = '';
    private _optionObserver: MutationObserver | null = null;

    static get observedAttributes(): string[] {
        return [
            'multiple',
            'lang',
            'disabled',
            'readonly',
            'name',
            'data-no-hits-text',
            'data-arrow-hint-text',
            'data-remove-chip-label',
            'data-chips-label',
        ];
    }

    connectedCallback(): void {
        this._instanceId = ++comboboxCounter;
        this._wire();
    }

    disconnectedCallback(): void {
        const input = this._input;
        if (input) {
            if (this._onInput) input.removeEventListener('input', this._onInput);
            if (this._onKeydown) input.removeEventListener('keydown', this._onKeydown);
        }
        if (this._onKeydown) this.removeEventListener('keydown', this._onKeydown);
        if (this._onFocusin) this.removeEventListener('focusin', this._onFocusin);
        if (this._onFocusout) this.removeEventListener('focusout', this._onFocusout);
        if (this._onMousedown) this.removeEventListener('mousedown', this._onMousedown);
        if (this._focusoutTimer) {
            clearTimeout(this._focusoutTimer);
            this._focusoutTimer = null;
        }
        if (this._onClick) this.removeEventListener('click', this._onClick);
        if (this._onDocPointer) document.removeEventListener('pointerdown', this._onDocPointer, true);
        this._stopFollowing();
        this._optionObserver?.disconnect();
        if (this._announceTimer) {
            clearTimeout(this._announceTimer);
            this._announceTimer = null;
        }

        this._onInput = null;
        this._onKeydown = null;
        this._onFocusin = null;
        this._onFocusout = null;
        this._onMousedown = null;
        this._onClick = null;
        this._onDocPointer = null;
        this._optionObserver = null;
        this._activeOption = null;
        this._arrowHint = null;
        this._results = null;
    }

    // Fokus delegeres til den synlige inputen. Host-elementet er ikke fokuserbart,
    // og den skjulte selecten er `hidden` (ikke fokuserbar). Uten dette lander
    // `element.focus()` — som form-rammeverk kaller for å hoppe til første felt med
    // valideringsfeil (f.eks. React Hook Form) — ingensteds.
    override focus(options?: FocusOptions): void {
        this._input?.focus(options);
    }

    attributeChangedCallback(name: string, _oldValue: string | null, newValue: string | null): void {
        if (!this.isConnected) return;
        if (name === 'disabled' || name === 'readonly') {
            this._syncControlState();
        } else if (name === 'multiple') {
            this._syncMultiState();
        } else if (name === 'name') {
            if (this._select) this._select.name = newValue ?? '';
        } else if (name === 'data-remove-chip-label' || name === 'data-arrow-hint-text') {
            this._syncChipLabels();
            this._syncArrowHint();
        } else if (name === 'data-chips-label') {
            this._syncChipsGroup();
        } else if (name === 'data-no-hits-text') {
            this._noHitsText = (newValue || '').trim();
            this._updateNoHits();
            if (this._isOpen) this._position();
        } else if (name === 'lang') {
            this._syncTexts();
        }
    }

    // ── Egenskaper ──────────────────────────────────────────────────────────

    get multiple(): boolean {
        // Godta data-multiple="false" som falsk (React-vennlig), i tillegg til
        // fravær av attributtet.
        const attr = this.getAttribute('multiple');
        return attr !== null && attr !== 'false';
    }

    set multiple(value: boolean) {
        this.toggleAttribute('multiple', value);
    }

    /**
     * Valgt verdi: `data-value` til valgt option, eller en liste i multi.
     *
     * Uten denne leser form-rammeverk som React Hook Form verdien fra første
     * `<input>` inni hosten, altså søkefeltet med etiketten (`+47`, ikke `47`).
     * Setteren fyrer ikke change, på samme måte som native `value`.
     */
    get value(): string | string[] {
        const selected = this._options
            .filter((o) => o.getAttribute('aria-selected') === 'true')
            .map((o) => o.getAttribute('data-value') ?? '');
        return this.multiple ? selected : (selected[0] ?? '');
    }

    set value(value: string | string[] | null | undefined) {
        const wanted = new Set(Array.isArray(value) ? value : value ? [value] : []);
        let matched: HTMLElement | null = null;
        for (const option of this._options) {
            const hit = wanted.has(option.getAttribute('data-value') ?? '') && (this.multiple || !matched);
            if (hit) matched = option;
            if (this.multiple) option.setAttribute('aria-selected', String(hit));
            else if (hit) option.setAttribute('aria-selected', 'true');
            else option.removeAttribute('aria-selected');
        }
        if (this.multiple) {
            for (const chip of this._chipElements()) {
                if (!wanted.has(chip.getAttribute('value') ?? '')) chip.remove();
            }
        } else if (this._input) {
            this._input.value = matched ? this._optionLabelText(matched) : '';
            // Feltet viser nå verdien, ikke et søk, så lista skal være hel.
            this._filter('');
        }
        this._syncFromInitialSelection();
    }

    private get _options(): HTMLElement[] {
        return this._listbox ? Array.from(this._listbox.querySelectorAll<HTMLElement>('.ix-combobox__option')) : [];
    }

    // Alt filteret viser, også deaktiverte. Styrer «Ingen treff» og antallet som
    // annonseres: et deaktivert treff finnes, selv om det ikke kan velges.
    private get _shownOptions(): HTMLElement[] {
        return this._options.filter((o) => !o.hidden);
    }

    private get _visibleOptions(): HTMLElement[] {
        return this._options.filter((o) => !o.hidden && o.getAttribute('aria-disabled') !== 'true');
    }

    private get _isDisabled(): boolean {
        return this.hasAttribute('disabled') || this.hasAttribute('readonly');
    }

    // ── Oppkobling ────────────────────────────────────────────────────────────

    private _wire(): void {
        this._input = this.querySelector<HTMLInputElement>('.ix-text-field > input');
        this._listbox = this.querySelector<HTMLElement>('.ix-combobox__listbox');
        this._toggle = this.querySelector<HTMLButtonElement>('.ix-combobox__toggle');
        this._chips = this.querySelector<HTMLElement>('[data-field="chips"]');
        this._noHits = this.querySelector<HTMLElement>('.ix-combobox__no-hits');
        this._select = this.querySelector<HTMLSelectElement>('select[data-field="native"]');

        const input = this._input;
        const listbox = this._listbox;

        if (!input || !listbox) {
            if (import.meta.env.DEV) {
                console.warn('[ix-combobox] Mangler <input> eller .ix-combobox__listbox. Komponenten er ikke aktiv.');
            }
            return;
        }

        if (import.meta.env.DEV && this._options.length === 0) {
            console.warn('[ix-combobox] Fant ingen .ix-combobox__option. Lista er tom.');
        }
        if (
            import.meta.env.DEV &&
            !input.getAttribute('aria-label') &&
            !input.getAttribute('aria-labelledby') &&
            !input.id
        ) {
            console.warn(
                '[ix-combobox] Inputen mangler tilgjengelig navn. Pakk komponenten i <ix-field> med <label>, eller sett aria-label.'
            );
        }

        // Opprett skjult select hvis forfatteren ikke la den til — kreves for
        // form-innsending uten React.
        if (!this._select) {
            const select = document.createElement('select');
            select.setAttribute('data-field', 'native');
            select.hidden = true;
            this.appendChild(select);
            this._select = select;
        }
        const nameAttr = this.getAttribute('name');
        if (nameAttr) this._select.name = nameAttr;

        // ── input-ARIA ──
        if (!input.id) input.id = `ix-combobox-input-${this._instanceId}`;
        input.setAttribute('role', 'combobox');
        input.setAttribute('aria-autocomplete', 'list');
        input.setAttribute('autocomplete', 'off');
        // Søket er ikke fritekst. Med stavekontroll leser VoiceOver feltet på nytt
        // som «feilstavet» når søket ikke er et ord, og avbryter «Ingen treff».
        input.setAttribute('spellcheck', 'false');
        input.setAttribute('aria-expanded', 'false');

        // ── listbox-ARIA ──
        if (!listbox.id) listbox.id = `ix-combobox-listbox-${this._instanceId}`;
        listbox.setAttribute('role', 'listbox');
        listbox.hidden = true;
        // Ikke et tab-stopp: en scrollbar boks blir ellers fokuserbar med Tab i
        // Chrome/Firefox, og da går tastaturet til lista i stedet for inputen.
        listbox.tabIndex = -1;
        input.setAttribute('aria-controls', listbox.id);

        // ── options-ARIA ──
        // Single: aria-selected settes KUN på valgt option (APG) — de øvrige har
        // ingen aria-selected, så skjermleser slipper å lese «ikke valgt» for hver.
        // Multi: options beholder true/false (listbox er aria-multiselectable).
        this._options.forEach((option, i) => {
            if (!option.id) option.id = `${listbox.id}-option-${i}`;
            option.setAttribute('role', 'option');
            if (this.multiple && !option.hasAttribute('aria-selected')) {
                option.setAttribute('aria-selected', 'false');
            }
        });
        if (!this.multiple) this._normalizeSelectedAria();

        // ── toggle-knapp ──
        if (this._toggle) {
            this._toggle.type = 'button';
            this._toggle.setAttribute('tabindex', '-1');
            this._syncToggleLabel();
            // Skjul fra skjermleser på touch så swipe-navigasjon ikke lukker lista.
            if (IS_TOUCH) this._toggle.setAttribute('aria-hidden', 'true');
        }

        // ── no-hits ──
        // Meldingen er bare visuell. Skjermleseren får teksten fra den skjulte
        // treff-regionen (_announceResults), som venter til tastaturekkoet er ferdig.
        // VoiceOver leste ikke opp meldingen når den kom i samme øyeblikk som tegnet.
        // aria-hidden hindrer at skjermlesere som leser role="status" i markupen,
        // leser den to ganger. Synlighet styres av tekstinnhold (CSS :empty).
        if (this._noHits) {
            // Ta vare på forfatterens tekst, men start tom så ingenting vises før
            // filteret faktisk gir 0 treff.
            this._noHitsText = (this.getAttribute('data-no-hits-text') || this._noHits.textContent || '').trim();
            this._noHits.textContent = '';
            this._noHits.removeAttribute('hidden');
            this._noHits.setAttribute('aria-hidden', 'true');
        }

        // Skjult live-region for treff-antall — må være i treet før filtrering
        // så skjermleseren fanger opp senere tekst-endringer.
        this._ensureResultsEl();

        this._syncMultiState();
        this._syncControlState();

        // Initial synk: bygg valgt-tilstand fra options som er markert selected i HTML.
        this._syncFromInitialSelection();

        // ── Event-lyttere ──
        this._onInput = () => this._handleInput();
        input.addEventListener('input', this._onInput);

        this._onKeydown = (e: KeyboardEvent) => this._handleKeydown(e);
        // Lytt på host (capture-fasen ikke nødvendig) så både input og chips fanges.
        this.addEventListener('keydown', this._onKeydown);

        this._onClick = (e: MouseEvent) => this._handleClick(e);
        this.addEventListener('click', this._onClick);

        // Havner DOM-fokus likevel i lista (f.eks. programmatisk), send det
        // tilbake til inputen så tastaturet virker (virtual focus).
        this._onFocusin = (e: FocusEvent) => {
            if (this._listbox?.contains(e.target as Node)) this._input?.focus();
        };
        this.addEventListener('focusin', this._onFocusin);

        // Fokus ut av komponenten lukker lista (f.eks. Tab videre).
        this._onFocusout = (e: FocusEvent) => this._handleFocusout(e);
        this.addEventListener('focusout', this._onFocusout);

        // Klikk og scroll i lista, på toggle eller chips skal ikke flytte
        // DOM-fokus fra inputen. Uten dette ville focusout over lukket lista før
        // click rakk å velge, og listboxen (tabindex=-1) ville fått fokus.
        this._onMousedown = (e: MouseEvent) => {
            const target = e.target as Node;
            if (
                this._listbox?.contains(target) ||
                this._toggle?.contains(target) ||
                (this._chips?.contains(target) ?? false)
            ) {
                e.preventDefault();
            }
        };
        this.addEventListener('mousedown', this._onMousedown);

        // Klikk utenfor lukker lista.
        this._onDocPointer = (e: Event) => {
            if (!isEventInside(this, e)) this._close();
        };
        document.addEventListener('pointerdown', this._onDocPointer, true);

        // Observer at options legges til/fjernes (React re-render) og re-wire ARIA.
        this._optionObserver = new MutationObserver(() => this._rewireOptions());
        this._optionObserver.observe(listbox, { childList: true, subtree: true });
    }

    // Re-kjør ARIA-oppsett på options etter DOM-endring (idempotent).
    private _rewireOptions(): void {
        const listbox = this._listbox;
        if (!listbox) return;
        this._options.forEach((option, i) => {
            if (!option.id) option.id = `${listbox.id}-option-${i}`;
            option.setAttribute('role', 'option');
            if (this.multiple && !option.hasAttribute('aria-selected')) {
                option.setAttribute('aria-selected', 'false');
            }
        });
        if (!this.multiple) this._normalizeSelectedAria();
        this._syncFromInitialSelection();
    }

    // Single (APG): behold aria-selected="true" kun der den er satt, fjern
    // attributtet der det ikke er «true» (inkl. en forfatter-satt "false") så
    // skjermleser ikke annonserer «ikke valgt» for hvert alternativ.
    private _normalizeSelectedAria(): void {
        for (const option of this._options) {
            if (option.getAttribute('aria-selected') !== 'true') {
                option.removeAttribute('aria-selected');
            }
        }
    }

    // ── Åpne / lukke ────────────────────────────────────────────────────────

    private get _isOpen(): boolean {
        return !!this._listbox && !this._listbox.hidden;
    }

    private _open(): void {
        if (this._isDisabled || this._isOpen || !this._listbox || !this._input) return;
        this._listbox.hidden = false;
        this._input.setAttribute('aria-expanded', 'true');
        this.setAttribute('data-open', '');
        // Filteret står fra forrige gang lista var åpen. Ga det 0 treff, skal
        // meldingen vises nå også, og ikke den tomme lista.
        this._updateNoHits();
        this._position();
        this._startFollowing();
        // Aktivt element: første valgte, ellers første synlige.
        const selected = this._visibleOptions.find((o) => o.getAttribute('aria-selected') === 'true');
        this._setActive(selected ?? this._visibleOptions[0] ?? null);
        this._announceResults();
    }

    private _close(): void {
        if (!this._isOpen || !this._listbox || !this._input) return;
        this._listbox.hidden = true;
        this._input.setAttribute('aria-expanded', 'false');
        this.removeAttribute('data-open');
        this._setActive(null);
        this._stopFollowing();
        // Ved flervalg er teksten i feltet bare et søk. Det forkastes når lista lukkes.
        if (this.multiple && this._input?.value) {
            this._input.value = '';
            this._filter('');
        }
        this._updateNoHits(); // tøm meldingen når lista lukkes
        this._resetResults(); // nullstill treff-annonsering så neste åpning re-annonserer
    }

    private _toggleOpen(): void {
        if (this._isOpen) this._close();
        else this._open();
    }

    // Lukk når fokus forlater komponenten. relatedTarget er null når fokus går
    // til et ikke-fokuserbart sted eller ut av vinduet — da venter vi til fokus
    // har landet og sjekker activeElement (bytte av fane lukker ikke lista).
    private _handleFocusout(e: FocusEvent): void {
        const next = e.relatedTarget as Node | null;
        if (next) {
            if (!this.contains(next)) this._close();
            return;
        }
        if (this._focusoutTimer) clearTimeout(this._focusoutTimer);
        this._focusoutTimer = setTimeout(() => {
            this._focusoutTimer = null;
            if (!this.isConnected) return;
            if (!this.contains(activeElementOf(this))) this._close();
        }, 0);
    }

    // ── Posisjonering (getBoundingClientRect + clamp, jf. tooltip.ts) ─────────

    private get _field(): HTMLElement | null {
        return this.querySelector<HTMLElement>('.ix-text-field') ?? this._input;
    }

    private _position(): void {
        const listbox = this._listbox;
        const field = this._field;
        if (!listbox || !field) return;

        const r = field.getBoundingClientRect();
        this._placedFor = this._placementKey(r);
        this._placePanel(listbox, r);
        // Ved 0 treff er lista skjult (data-empty), og meldingen står der lista ellers ville stått.
        if (this._noHits?.textContent) this._placePanel(this._noHits, r);
    }

    private _placePanel(panel: HTMLElement, r: DOMRect): void {
        const vh = window.innerHeight || 0;
        const gap = 4;

        // Bredden følger feltet, men min-width i CSS kan gjøre lista bredere. Høyre kant holdes
        // innenfor skjermen, ellers kuttes lista på smale skjermer og ved zoom. Den er fixed, så
        // det som havner utenfor, kan ikke scrolles fram.
        panel.style.width = `${r.width}px`;
        const vw = this._viewportWidth();
        const right = vw ? vw - panel.offsetWidth - 8 : r.left;
        panel.style.left = `${Math.max(8, Math.min(r.left, right))}px`;

        // Mål panelet for flip-avgjørelse.
        const ph = panel.offsetHeight;
        const spaceBelow = vh - r.bottom;
        const spaceAbove = r.top;
        const flipUp = ph > spaceBelow && spaceAbove > spaceBelow;

        if (flipUp) {
            panel.style.top = `${Math.max(8, r.top - ph - gap)}px`;
        } else {
            panel.style.top = `${r.bottom + gap}px`;
        }
    }

    // Uten rullefeltet, så lista ikke havner under det.
    private _viewportWidth(): number {
        return document.documentElement.clientWidth || window.innerWidth || 0;
    }

    // Med bredden på skjermen, fordi plasseringen holder lista innenfor høyre kant.
    private _placementKey(r: DOMRect): string {
        return `${r.top},${r.left},${r.width},${r.height},${window.innerHeight},${this._viewportWidth()}`;
    }

    // Feltet kan flytte seg uten scroll eller resize, for eksempel når en modal
    // blir høyere. Sjekk én gang per frame mens lista er åpen, så den følger med.
    private _startFollowing(): void {
        if (this._followFrame !== null) return;
        const follow = () => {
            this._followFrame = requestAnimationFrame(follow);
            const field = this._field;
            if (field && this._placementKey(field.getBoundingClientRect()) !== this._placedFor) this._position();
        };
        this._followFrame = requestAnimationFrame(follow);
    }

    private _stopFollowing(): void {
        if (this._followFrame !== null) {
            cancelAnimationFrame(this._followFrame);
            this._followFrame = null;
        }
    }

    // ── Filtrering ────────────────────────────────────────────────────────────

    private _handleInput(): void {
        if (this._isDisabled) return;
        const query = (this._input?.value ?? '').trim();
        // Åpne før filtrering: _updateNoHits() krever at lista er åpen for å vise
        // no-hits-teksten, ellers annonseres den aldri ved 0 treff.
        if (!this._isOpen) this._open();
        this._filter(query);
        // Aktivt element til første synlige treff.
        this._setActive(this._visibleOptions[0] ?? null);
    }

    private _filter(query: string): void {
        const options = this._options;
        if (!query) {
            options.forEach((o) => (o.hidden = false));
        } else {
            for (const option of options) {
                // Søk i label, verdi og beskrivelse — treff i én av dem er nok.
                option.hidden = !this._searchTexts(option).some((text) => this._match(text, query));
            }
        }
        this._updateNoHits();
        // Plasser etter filtreringen: høyden på lista avhenger av treffene, og
        // ved 0 treff er den skjult (data-empty) mens meldingen tar plassen.
        if (this._isOpen) this._position();
        this._announceResults();
    }

    // Tekstene et søk skal treffe: label, data-value og beskrivelse (2. linje).
    private _searchTexts(option: HTMLElement): string[] {
        return [
            this._optionLabelText(option),
            option.getAttribute('data-value') ?? '',
            this._optionDescriptionText(option),
        ].filter((text) => text.length > 0);
    }

    // Locale-bevisst substring-match (æøå, aksent-uavhengig).
    private _match(text: string, query: string): boolean {
        const l = text.length;
        const q = query.length;
        if (q === 0) return true;
        if (q > l) return false;
        for (let i = 0; i + q <= l; i++) {
            if (COLLATOR.compare(text.slice(i, i + q), query) === 0) return true;
        }
        return false;
    }

    // Rekkefølge: attributtet, så teksten forfatteren skrev i markupen, så innebygd.
    private _noHitsMessage(): string {
        return this._noHitsText || TEXTS(resolveLocale(this)).noHits;
    }

    // Aria-label på toggle-knappen. Konsumentens egen label (attributt eller
    // aria-labelledby) står urørt; bare vår egen tekst følger språket.
    private _toggleLabelIsOurs = false;
    private _syncToggleLabel(): void {
        const toggle = this._toggle;
        if (!toggle) return;
        const own = toggle.getAttribute('aria-label') || toggle.getAttribute('aria-labelledby');
        if (own && !this._toggleLabelIsOurs) return;
        toggle.setAttribute('aria-label', TEXTS(resolveLocale(this)).toggle);
        this._toggleLabelIsOurs = true;
    }

    // Språket kan byttes etter oppstart; setter alt som følger `lang` på nytt.
    private _syncTexts(): void {
        this._syncToggleLabel();
        this._syncChipLabels();
        this._syncChipsGroup();
        this._syncArrowHint();
        this._updateNoHits();
        if (this._isOpen) this._position();
        this._resetResults();
    }

    private _updateNoHits(): void {
        if (!this._noHits) return;
        // Vis kun når lista er åpen og filteret gir 0 treff. Toggle tekst, ikke
        // synlighet, så live-regionen annonseres når teksten dukker opp.
        const show = this._isOpen && this._shownOptions.length === 0;
        this._noHits.textContent = show ? this._noHitsMessage() : '';
        // Den tomme lista er bare en ramme. Skjul den, og la meldingen ta plassen.
        this._listbox?.toggleAttribute('data-empty', show);
        // Som i APG: ved 0 treff er lista lukket for skjermleseren, og meldingen
        // kommer fra live-regionen. Åpen eller lukket styres fortsatt av hidden.
        this._input?.setAttribute('aria-expanded', String(this._isOpen && !show));
    }

    private _optionLabelText(option: HTMLElement): string {
        const labelEl = option.querySelector('.ix-combobox__option-label');
        return (labelEl?.textContent ?? option.textContent ?? '').trim();
    }

    private _optionDescriptionText(option: HTMLElement): string {
        const descEl = option.querySelector('.ix-combobox__option-description');
        return (descEl?.textContent ?? '').trim();
    }

    // ── Aktivt element (virtual focus) ─────────────────────────────────────────

    private _setActive(option: HTMLElement | null): void {
        if (this._activeOption && this._activeOption !== option) {
            this._activeOption.removeAttribute('data-active');
        }
        this._activeOption = option;
        if (option) {
            option.setAttribute('data-active', '');
            this._input?.setAttribute('aria-activedescendant', option.id);
            // scrollIntoView finnes ikke i jsdom (ingen layout); vær defensiv.
            option.scrollIntoView?.({ block: 'nearest' });
        } else {
            this._input?.removeAttribute('aria-activedescendant');
        }
    }

    private _moveActive(delta: number): void {
        const visible = this._visibleOptions;
        if (visible.length === 0) return;
        const current = this._activeOption ? visible.indexOf(this._activeOption) : -1;
        let next = current + delta;
        if (next < 0) next = 0;
        if (next >= visible.length) next = visible.length - 1;
        this._setActive(visible[next]);
    }

    // ── Tastatur ──────────────────────────────────────────────────────────────

    private _handleKeydown(e: KeyboardEvent): void {
        if (this._isDisabled) return;
        const target = e.target as HTMLElement;

        // Escape lukker lista uansett hvor fokus er (input, chip, toggle) — target
        // er ikke garantert å være inputen i nettleseren, så dette må stå FØR
        // input-sjekken under. Flytt fokus tilbake til input etter lukking.
        if (e.key === 'Escape' && this._isOpen) {
            e.preventDefault();
            this._close();
            this._input?.focus();
            return;
        }

        const isChip = target instanceof HTMLDataElement && target.classList.contains('ix-chip');
        if (isChip) {
            this._handleChipKeydown(e, target as HTMLDataElement);
            return;
        }
        if (target !== this._input) return;
        this._handleInputKeydown(e);
    }

    private _handleInputKeydown(e: KeyboardEvent): void {
        const input = this._input;
        if (!input) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                if (!this._isOpen) this._open();
                else this._moveActive(1);
                break;
            case 'ArrowUp':
                e.preventDefault();
                if (!this._isOpen) this._open();
                else this._moveActive(-1);
                break;
            case 'Enter':
                if (this._isOpen && this._activeOption) {
                    e.preventDefault();
                    this._selectOption(this._activeOption);
                }
                break;
            // Escape håndteres i _handleKeydown (target-uavhengig).
            case 'ArrowLeft':
            case 'Backspace': {
                // Ved tom markør på start av input i multi: hopp til siste chip.
                if (this.multiple && input.selectionStart === 0 && input.selectionEnd === 0) {
                    const chips = this._chipElements();
                    const last = chips[chips.length - 1];
                    if (last) {
                        e.preventDefault();
                        last.focus();
                    }
                }
                break;
            }
        }
    }

    private _handleChipKeydown(e: KeyboardEvent, chip: HTMLDataElement): void {
        const chips = this._chipElements();
        const index = chips.indexOf(chip);

        switch (e.key) {
            case 'ArrowLeft':
                e.preventDefault();
                chips[index - 1]?.focus();
                break;
            case 'ArrowRight':
                e.preventDefault();
                (chips[index + 1] ?? this._input)?.focus();
                break;
            case 'Backspace':
            case 'Delete':
            case 'Enter':
            case ' ': {
                e.preventDefault();
                const value = chip.getAttribute('value') ?? '';
                // Flytt fokus fornuftig før fjerning.
                const next = chips[index + 1] ?? chips[index - 1] ?? this._input;
                this._deselectValue(value);
                next?.focus();
                break;
            }
        }
    }

    // ── Klikk ───────────────────────────────────────────────────────────────

    private _handleClick(e: MouseEvent): void {
        if (this._isDisabled) return;
        const target = e.target as HTMLElement;

        // Toggle-knapp
        if (this._toggle && this._toggle.contains(target)) {
            e.preventDefault();
            this._input?.focus();
            this._toggleOpen();
            return;
        }

        // Chip (eller dens ::after-kryss) → fjern
        const chip = target.closest<HTMLDataElement>('data.ix-chip');
        if (chip && this.contains(chip)) {
            e.preventDefault();
            this._deselectValue(chip.getAttribute('value') ?? '');
            this._input?.focus();
            return;
        }

        // Option → velg
        const option = target.closest<HTMLElement>('.ix-combobox__option');
        if (option && this._listbox?.contains(option)) {
            if (option.getAttribute('aria-disabled') === 'true') return;
            this._selectOption(option);
            return;
        }

        // Klikk i feltet åpner lista.
        if (this._input && (target === this._input || this.querySelector('.ix-text-field')?.contains(target))) {
            this._input.focus();
            if (!this._isOpen) this._open();
        }
    }

    // ── Valg ──────────────────────────────────────────────────────────────────

    private _selectOption(option: HTMLElement): void {
        const value = option.getAttribute('data-value') ?? '';
        const label = this._optionLabelText(option);

        if (this.multiple) {
            const isSelected = option.getAttribute('aria-selected') === 'true';
            if (isSelected) {
                this._deselectValue(value);
            } else {
                option.setAttribute('aria-selected', 'true');
                this._addChip(value, label);
                this._syncSelect();
                this._emitChange();
            }
            // Søket står, så brukeren kan velge flere treff etter hverandre.
            this._setActive(option);
        } else {
            // Single (APG): marker denne, fjern aria-selected på øvrige (ikke
            // sett "false") så skjermleser ikke leser «ikke valgt» for hver.
            for (const o of this._options) {
                if (o === option) o.setAttribute('aria-selected', 'true');
                else o.removeAttribute('aria-selected');
            }
            if (this._input) this._input.value = label;
            // Feltet viser nå valget, ikke søket, så lista skal være hel.
            this._filter('');
            this._syncSelect();
            this._emitChange();
            this._close();
        }
    }

    private _deselectValue(value: string): void {
        const option = this._options.find((o) => (o.getAttribute('data-value') ?? '') === value);
        option?.setAttribute('aria-selected', 'false');
        this._removeChip(value);
        this._syncSelect();
        this._emitChange();
    }

    // Bygg valgt-tilstand fra options som allerede har aria-selected="true" i HTML.
    private _syncFromInitialSelection(): void {
        const selected = this._options.filter((o) => o.getAttribute('aria-selected') === 'true');
        if (this.multiple) {
            // Rendre chips som mangler.
            for (const option of selected) {
                const value = option.getAttribute('data-value') ?? '';
                if (!this._chipElements().some((c) => c.getAttribute('value') === value)) {
                    this._addChip(value, this._optionLabelText(option));
                }
            }
        } else if (selected[0] && this._input && !this._input.value) {
            this._input.value = this._optionLabelText(selected[0]);
        }
        this._syncSelect();
    }

    // ── Chips (kun multi) ──────────────────────────────────────────────────────

    private _chipElements(): HTMLDataElement[] {
        return this._chips ? Array.from(this._chips.querySelectorAll<HTMLDataElement>('data.ix-chip')) : [];
    }

    private _addChip(value: string, label: string): void {
        if (!this._chips) return;
        if (this._chipElements().some((c) => c.getAttribute('value') === value)) return;
        const chip = document.createElement('data');
        chip.className = 'ix-chip';
        chip.setAttribute('data-removable', '');
        chip.setAttribute('value', value);
        // role="button": chipen ER fjern-handlingen (klikk/Enter/Space/Backspace/
        // Delete fjerner). role="option" ville vært ugyldig her — chips ligger i en
        // role="group"-wrapper, ikke i en listbox.
        chip.setAttribute('role', 'button');
        chip.setAttribute('tabindex', '-1');
        chip.textContent = label;
        chip.setAttribute('aria-label', this._chipLabel(label));
        this._chips.appendChild(chip);
        // Chips står over feltet, så en ny chip (eller linjeskift) flytter feltet.
        if (this._isOpen) this._position();
    }

    private _removeChip(value: string): void {
        this._chipElements()
            .find((c) => c.getAttribute('value') === value)
            ?.remove();
        if (this._isOpen) this._position();
    }

    private _chipLabel(label: string): string {
        // Både overstyringen og den innebygde teksten er et suffiks, så valgnavnet står først (WCAG 2.5.3).
        const remove = this.getAttribute('data-remove-chip-label');
        return `${label}, ${remove || TEXTS(resolveLocale(this)).removeChip}`;
    }

    private _syncChipLabels(): void {
        for (const chip of this._chipElements()) {
            chip.setAttribute('aria-label', this._chipLabel((chip.textContent ?? '').trim()));
        }
    }

    // ── Skjult select (form-synk) ───────────────────────────────────────────

    private _syncSelect(): void {
        const select = this._select;
        if (!select) return;
        select.toggleAttribute('multiple', this.multiple);

        const selectedOptions = this._options.filter((o) => o.getAttribute('aria-selected') === 'true');
        // Bygg options på nytt — enkelt og robust for både single og multi.
        select.textContent = '';
        for (const option of selectedOptions) {
            const value = option.getAttribute('data-value') ?? '';
            const opt = new Option(this._optionLabelText(option), value, true, true);
            select.add(opt);
        }
    }

    private _emitChange(): void {
        // Native change på den skjulte selecten: gjør at form-lyttere (ren HTML,
        // Vue, Angular, React Hook Form via register) som lytter på det navngitte
        // form-elementet hører endringen. Programmatisk verdiendring fyrer ikke
        // change av seg selv, og host-CustomEventen under bobler ikke NED til
        // selecten (som er et barn), så vi må dispatche eksplisitt her.
        this._select?.dispatchEvent(new Event('change', { bubbles: true }));
        this.dispatchEvent(new CustomEvent('change', { bubbles: true }));
    }

    // ── Tilstand ──────────────────────────────────────────────────────────────

    private _syncControlState(): void {
        const input = this._input;
        if (!input) return;
        const disabled = this.hasAttribute('disabled');
        const readonly = this.hasAttribute('readonly');
        input.disabled = disabled;
        input.readOnly = readonly;
        this.toggleAttribute('data-disabled', disabled);
        this.toggleAttribute('data-readonly', readonly);
        if (disabled || readonly) this._close();
    }

    private _syncMultiState(): void {
        const multiple = this.multiple;
        if (this._listbox) {
            this._listbox.setAttribute('aria-multiselectable', multiple ? 'true' : 'false');
        }
        this._syncChipsGroup();
        this._syncArrowHint();
        this._syncSelect();
    }

    // Chips-wrapperen er en role="group" så chip-knappene har en gyldig, navngitt
    // gruppekontekst for skjermleser (navn fra data-chips-label, ellers innebygd). Kun multi —
    // wrapperen finnes ikke i single.
    private _syncChipsGroup(): void {
        const chips = this._chips;
        if (!chips) return;
        if (this.multiple) {
            chips.setAttribute('role', 'group');
            chips.setAttribute('aria-label', localizedText(this, 'data-chips-label', TEXTS, 'chips'));
        } else {
            chips.removeAttribute('role');
            chips.removeAttribute('aria-label');
        }
    }

    // Piltast-hint på input i multi-modus så skjermleser vet at chips nås med pil.
    // Bruker aria-describedby mot et skjult .ix-sr-only-element (bredt AT-støttet),
    // ikke aria-description (ujevn støtte). WC-en eier elementet, som den skjulte
    // <select>, så rene HTML-forfattere får hintet uten å skrive det selv.
    private _syncArrowHint(): void {
        const input = this._input;
        if (!input) return;
        if (this.multiple) {
            const el = this._ensureArrowHintEl();
            el.textContent = localizedText(this, 'data-arrow-hint-text', TEXTS, 'arrowHint');
            this._addDescribedBy(el.id);
        } else if (this._arrowHint) {
            this._arrowHint.textContent = '';
            this._removeDescribedBy(this._arrowHint.id);
        }
    }

    private _ensureArrowHintEl(): HTMLElement {
        if (!this._arrowHint) {
            const el = document.createElement('span');
            el.className = 'ix-sr-only';
            el.id = `ix-combobox-arrow-hint-${this._instanceId}`;
            this.appendChild(el);
            this._arrowHint = el;
        }
        return this._arrowHint;
    }

    // ── aria-describedby (additiv merge) ────────────────────────────────────
    // ix-field skriver også aria-describedby på samme input (description/error).
    // Rekkefølgen på connectedCallback mellom de to custom elements er ikke
    // garantert, så vi MÅ merge additivt: aldri overskriv, kun legg til/fjern vår
    // egen id.
    private _addDescribedBy(id: string): void {
        const input = this._input;
        if (!input || !id) return;
        const tokens = (input.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
        if (!tokens.includes(id)) {
            tokens.push(id);
            input.setAttribute('aria-describedby', tokens.join(' '));
        }
    }

    private _removeDescribedBy(id: string): void {
        const input = this._input;
        if (!input || !id) return;
        const tokens = (input.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
        const next = tokens.filter((t) => t !== id);
        if (next.length) input.setAttribute('aria-describedby', next.join(' '));
        else input.removeAttribute('aria-describedby');
    }

    // ── Treff-annonsering (skjult live-region, debounced) ────────────────────
    // Skjult (.ix-sr-only). Annonserer antall treff via en i18n-mal med {n}, og
    // no-hits-teksten ved 0 treff. Debounced + kun-ved-endring så rask skriving
    // ikke oversvømmer skjermleseren, og «Ingen treff» ikke gjentas per tegn.
    private _ensureResultsEl(): HTMLElement {
        if (!this._results) {
            const el = document.createElement('div');
            el.className = 'ix-sr-only';
            el.setAttribute('role', 'status');
            el.id = `ix-combobox-results-${this._instanceId}`;
            this.appendChild(el);
            this._results = el;
        }
        return this._results;
    }

    private _announceResults(): void {
        const el = this._results;
        if (!el) return;
        const count = this._shownOptions.length;
        if (!this._isOpen) return;
        // Stopp en ventende melding først, også når antallet er det samme som sist.
        // Ellers leses «Ingen treff» opp etter at en skrivefeil er rettet.
        if (this._announceTimer) clearTimeout(this._announceTimer);
        this._announceTimer = null;
        if (count === this._lastAnnouncedCount) return;
        const template = this.getAttribute('data-results-text');
        const text =
            count === 0
                ? this._noHitsMessage()
                : template
                  ? template.replace('{n}', String(count))
                  : TEXTS(resolveLocale(this)).results(count);
        this._announceTimer = setTimeout(() => {
            if (!this.isConnected) return;
            el.textContent = text;
            this._lastAnnouncedCount = count;
        }, ANNOUNCE_DELAY_MS);
    }

    private _resetResults(): void {
        if (this._announceTimer) {
            clearTimeout(this._announceTimer);
            this._announceTimer = null;
        }
        this._lastAnnouncedCount = -1;
        if (this._results) this._results.textContent = '';
    }
}
