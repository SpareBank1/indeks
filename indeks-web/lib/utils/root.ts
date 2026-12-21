/**
 * Oppslag som virker når komponenten ligger i en shadow root.
 *
 * Indeks bruker ikke Shadow DOM selv, men apper kan rendre i sin egen. Da peker
 * `e.target` for lyttere på `document` og `document.activeElement` på host-elementet,
 * og `document.getElementById` finner ikke elementer inne i rooten.
 */

type Root = Document | ShadowRoot;

function rootOf(node: Node): Root {
    const root = node.getRootNode();
    return root instanceof Document || root instanceof ShadowRoot ? root : (node.ownerDocument ?? document);
}

/** True når eventen skjedde i `el` eller et barn av den. */
export function isEventInside(el: Node, e: Event): boolean {
    return e.composedPath().includes(el);
}

/** Elementet med fokus i rooten `node` ligger i. */
export function activeElementOf(node: Node): Element | null {
    return rootOf(node).activeElement;
}

/** Element med `id` i rooten `node` ligger i. */
export function elementByIdIn(node: Node, id: string): HTMLElement | null {
    return rootOf(node).getElementById(id);
}
