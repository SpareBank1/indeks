import type { ComponentType } from 'react';

export type Tema = {
    id: string;
    // Label på bryteren, f.eks. «Julepynt».
    navn: string;
    erAktiv: (dato: Date) => boolean;
    Komponent: ComponentType;
};
