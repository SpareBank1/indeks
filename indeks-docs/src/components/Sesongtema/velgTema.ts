import type { Tema } from './typer';

// ?tema=<id> tvinger fram et tema, ?tema=av slår temaer av.
export function velgTema(temaer: Tema[], dato: Date, søk: string): Tema | null {
    const overstyring = new URLSearchParams(søk).get('tema');
    if (overstyring === 'av') return null;
    if (overstyring) {
        const tvunget = temaer.find((tema) => tema.id === overstyring);
        if (tvunget) return tvunget;
    }
    return temaer.find((tema) => tema.erAktiv(dato)) ?? null;
}
