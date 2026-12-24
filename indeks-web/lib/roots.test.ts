import { afterEach, describe, expect, it, vi } from 'vitest';
import './modal/modal';
import './tooltip/tooltip';
import { observeRoot } from './roots';

// jsdom har ikke showModal() og close(). Stubbene speiler nettleseren.
function patchDialog(dialog: HTMLDialogElement): void {
    dialog.showModal = function showModal() {
        this.open = true;
    };
    dialog.close = function close() {
        if (!this.open) return;
        this.open = false;
        this.dispatchEvent(new Event('close'));
    };
}

function shadow(html: string, registrer = true): ShadowRoot {
    const host = document.createElement('div');
    document.body.append(host);
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = html;
    root.querySelectorAll('dialog').forEach(patchDialog);
    if (registrer) observeRoot(root);
    return root;
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => {
    document.body.innerHTML = '';
    document.body.style.overflow = '';
    vi.useRealTimers();
});

describe('Modal i en shadow root', () => {
    const html = `
        <button data-modal-open="m">Åpne</button>
        <dialog class="ix-modal" id="m"><button data-modal-close>Lukk</button></dialog>`;

    it('data-modal-open finner dialogen i rooten og låser scroll', () => {
        const root = shadow(html);
        root.querySelector<HTMLButtonElement>('[data-modal-open]')!.click();
        expect(root.querySelector('dialog')!.open).toBe(true);
        expect(document.body.style.overflow).toBe('hidden');
    });

    it('data-modal-close lukker og slipper scroll-låsen', () => {
        const root = shadow(html);
        root.querySelector<HTMLButtonElement>('[data-modal-open]')!.click();
        root.querySelector<HTMLButtonElement>('[data-modal-close]')!.click();
        expect(root.querySelector('dialog')!.open).toBe(false);
        expect(document.body.style.overflow).toBe('');
    });

    it('observeren ser showModal() uten klikk, som fra React', async () => {
        const root = shadow(html);
        root.querySelector('dialog')!.showModal();
        await tick();
        expect(document.body.style.overflow).toBe('hidden');
    });

    it('uten observeRoot skjer ingenting, som før', () => {
        const root = shadow(html, false);
        root.querySelector<HTMLButtonElement>('[data-modal-open]')!.click();
        expect(root.querySelector('dialog')!.open).toBe(false);
    });

    it('samme root to ganger åpner ikke to ganger', () => {
        const root = shadow(html);
        observeRoot(root);
        const dialog = root.querySelector('dialog')!;
        const showModal = vi.spyOn(dialog, 'showModal');
        root.querySelector<HTMLButtonElement>('[data-modal-open]')!.click();
        expect(showModal).toHaveBeenCalledTimes(1);
    });
});

describe('Tooltip i en shadow root', () => {
    it('tipsboksen legges i rooten og kobles med aria-describedby', () => {
        const root = shadow('<button data-tooltip="Hjelpetekst">Info</button>');
        const trigger = root.querySelector('button')!;
        trigger.dispatchEvent(new FocusEvent('focusin', { bubbles: true, composed: true }));

        const tip = root.getElementById(trigger.getAttribute('aria-describedby')!);
        expect(tip?.textContent).toBe('Hjelpetekst');
        expect(tip?.hidden).toBe(false);
        expect(document.body.querySelector('.ix-tooltip')).toBeNull();
    });

    it('Escape skjuler den', () => {
        const root = shadow('<button data-tooltip="Hjelpetekst">Info</button>');
        const trigger = root.querySelector('button')!;
        trigger.dispatchEvent(new FocusEvent('focusin', { bubbles: true, composed: true }));
        trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
        expect(root.querySelector<HTMLElement>('.ix-tooltip')!.hidden).toBe(true);
        expect(trigger.hasAttribute('aria-describedby')).toBe(false);
    });

    it('en trigger i dokumentet får fortsatt tipsboksen i body', () => {
        document.body.innerHTML = '<button data-tooltip="I dokumentet">Info</button>';
        const trigger = document.querySelector('button')!;
        trigger.dispatchEvent(new FocusEvent('focusin', { bubbles: true, composed: true }));
        expect(document.body.querySelector('.ix-tooltip')?.textContent).toBe('I dokumentet');
    });

    it('en trigger med et tredjeparts-element med egen shadow DOM virker som før', () => {
        document.body.innerHTML = '<button data-tooltip="Ytre">Info <span id="ikon"></span></button>';
        const ikon = document.getElementById('ikon')!.attachShadow({ mode: 'open' });
        ikon.innerHTML = '<b>i</b>';
        ikon.querySelector('b')!.dispatchEvent(new FocusEvent('focusin', { bubbles: true, composed: true }));
        expect(document.body.querySelector('.ix-tooltip')?.textContent).toBe('Ytre');
    });
});

describe('registeret', () => {
    it('en root registrert før modulene lastes, blir plukket opp', async () => {
        vi.resetModules();
        const host = document.createElement('div');
        document.body.append(host);
        const root = host.attachShadow({ mode: 'open' });
        root.innerHTML = '<button data-modal-open="tidlig">Åpne</button><dialog class="ix-modal" id="tidlig"></dialog>';
        patchDialog(root.querySelector('dialog')!);

        // Som om observeRoot ble kalt fra en annen kopi før dette scriptet ble lastet:
        // rooten står i registeret, men eventen er sendt før noen lyttet.
        const registry = (globalThis as Record<symbol, Set<ShadowRoot>>)[Symbol.for('@sb1/indeks:roots')];
        registry.add(root);
        await import('./modal/modal');

        root.querySelector<HTMLButtonElement>('[data-modal-open]')!.click();
        expect(root.querySelector('dialog')!.open).toBe(true);
    });
});
