import type { Tema } from '../typer';
import { iPeriode } from '../dato';
import Jul from './Jul';

export const jul: Tema = {
    id: 'jul',
    navn: 'Julepynt',
    erAktiv: (dato) => iPeriode(dato, { fra: [12, 1], til: [1, 7] }),
    Komponent: Jul,
};
