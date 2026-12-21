import type { ComponentType } from 'react';
import type { Sesongmengde } from '@site/src/preferences/storage';

export type Tema = {
    id: string;
    // Label på bryteren, f.eks. «Julepynt».
    navn: string;
    erAktiv: (dato: Date) => boolean;
    Komponent: ComponentType<{ mengde: Sesongmengde }>;
};
