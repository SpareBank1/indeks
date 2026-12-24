/**
 * Får Modal og Tooltip til å virke i en shadow root. Kall den én gang per root,
 * for eksempel der appen lager rooten. Samme root to ganger gjør ingenting.
 *
 * Modulene ligger i indeks-web, som lastes fra CDN. Dette er en kopi av
 * `observeRoot` derfra, med samme nøkkel og event, så den treffer modulene uten å
 * importere web-pakka. `roots.sync.test.ts` holder dem like.
 */
export function observeRoot(root: ShadowRoot): void {
    const global = globalThis as { [key: symbol]: Set<ShadowRoot> | undefined };
    const key = Symbol.for('@sb1/indeks:roots');
    const roots = (global[key] ??= new Set());
    if (roots.has(root)) return;
    roots.add(root);
    document.dispatchEvent(new CustomEvent('ix-observe-root', { detail: root }));
}
