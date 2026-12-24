import { afterEach, expect, it } from 'vitest';
import '@sb1/indeks-web';
import { observeRoot } from './roots';

// observeRoot dupliseres i indeks-react og indeks-web (React importerer ikke web).
// Testen sjekker at React-kopien treffer modulene i web: en modal i en shadow root
// åpnes bare hvis registeret og eventen er de samme.
afterEach(() => {
    document.body.innerHTML = '';
});

it('observeRoot fra React får Modal i web til å virke i rooten', () => {
    const host = document.createElement('div');
    document.body.append(host);
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = '<button data-modal-open="m">Åpne</button><dialog class="ix-modal" id="m"></dialog>';
    const dialog = root.querySelector('dialog')!;
    dialog.showModal = function showModal() {
        this.open = true;
    };

    observeRoot(root);
    root.querySelector<HTMLButtonElement>('[data-modal-open]')!.click();
    expect(dialog.open).toBe(true);
});
