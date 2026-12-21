import { afterEach, describe, expect, it } from 'vitest';
import { activeElementOf, elementByIdIn, isEventInside } from './root';

function shadow(html: string): ShadowRoot {
    const host = document.createElement('div');
    document.body.append(host);
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = html;
    return root;
}

afterEach(() => {
    document.body.innerHTML = '';
});

describe('i en shadow root', () => {
    it('isEventInside ser gjennom grensen', () => {
        const root = shadow('<div id="a"><button>Inni</button></div><button id="b">Utenfor</button>');
        const a = root.getElementById('a')!;
        const treff: boolean[] = [];
        const lytter = (e: Event) => treff.push(isEventInside(a, e));
        document.addEventListener('pointerdown', lytter, true);
        a.querySelector('button')!.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
        root.getElementById('b')!.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
        document.removeEventListener('pointerdown', lytter, true);
        expect(treff).toEqual([true, false]);
    });

    it('activeElementOf gir elementet i rooten, ikke host-elementet', () => {
        const root = shadow('<input id="felt">');
        const felt = root.getElementById('felt') as HTMLInputElement;
        felt.focus();
        expect(document.activeElement).toBe(root.host);
        expect(activeElementOf(felt)).toBe(felt);
    });

    it('elementByIdIn finner elementer i rooten', () => {
        const root = shadow('<div id="fane"></div><div id="panel"></div>');
        expect(document.getElementById('panel')).toBeNull();
        expect(elementByIdIn(root.getElementById('fane')!, 'panel')).toBe(root.getElementById('panel'));
    });
});

describe('i dokumentet', () => {
    it('virker som før', () => {
        document.body.innerHTML = '<input id="felt"><div id="panel"></div>';
        const felt = document.getElementById('felt') as HTMLInputElement;
        felt.focus();
        expect(activeElementOf(felt)).toBe(felt);
        expect(elementByIdIn(felt, 'panel')).toBe(document.getElementById('panel'));
    });

    it('frakoblet element bruker dokumentet', () => {
        const el = document.createElement('div');
        document.body.innerHTML = '<div id="panel"></div>';
        expect(elementByIdIn(el, 'panel')).toBe(document.getElementById('panel'));
    });
});
