/**
 * Røttene atferds-modulene (Modal og Tooltip) lytter i.
 *
 * Modulene lytter på `document`. Derfra ser de ikke inn i en shadow root, så en app
 * som rendrer i en, registrerer rooten med `observeRoot`. Da lytter og observerer
 * modulene i rooten også.
 *
 * Registeret ligger på globalThis og nye røtter varsles med en event på document.
 * Da virker `observeRoot` fra CDN-scriptet, fra npm og fra indeks-react mot de samme
 * modulene, og det spiller ingen rolle om rooten registreres før scriptet er lastet.
 * indeks-react har en kopi av `observeRoot` med samme nøkkel og event.
 */

export type Root = Document | ShadowRoot;

const REGISTRY_KEY = Symbol.for('@sb1/indeks:roots');
export const OBSERVE_ROOT_EVENT = 'ix-observe-root';

function registry(): Set<ShadowRoot> {
    const global = globalThis as { [REGISTRY_KEY]?: Set<ShadowRoot> };
    return (global[REGISTRY_KEY] ??= new Set());
}

/**
 * Får Modal og Tooltip til å virke i en shadow root. Kall den én gang per root.
 * Samme root to ganger gjør ingenting. Lukkede shadow roots støttes ikke.
 */
export function observeRoot(root: ShadowRoot): void {
    const roots = registry();
    if (roots.has(root)) return;
    roots.add(root);
    document.dispatchEvent(new CustomEvent(OBSERVE_ROOT_EVENT, { detail: root }));
}

/** Kjører `attach` for dokumentet, for røtter som alt er registrert, og for nye. */
export function onRoot(attach: (root: Root) => void): void {
    if (typeof document === 'undefined') return;
    attach(document);
    registry().forEach(attach);
    document.addEventListener(OBSERVE_ROOT_EVENT, (e) => {
        const root = (e as CustomEvent<unknown>).detail;
        if (root instanceof ShadowRoot) attach(root);
    });
}

/**
 * True når eventen startet i en annen registrert root enn den lytteren står i.
 * `e.target` er da host-elementet, og lytteren i den rooten tar eventen. Røtter som
 * ikke er registrert, for eksempel i et tredjeparts-element, behandles som før.
 */
export function handledInOtherRoot(e: Event): boolean {
    const origin = e.composedPath()[0];
    if (!(origin instanceof Node)) return false;
    const originRoot = origin.getRootNode();
    return originRoot !== e.currentTarget && originRoot instanceof ShadowRoot && registry().has(originRoot);
}

export function rootOf(node: Node): Root {
    const root = node.getRootNode();
    return root instanceof ShadowRoot ? root : (node.ownerDocument ?? document);
}
