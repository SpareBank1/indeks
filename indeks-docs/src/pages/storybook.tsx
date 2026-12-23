import type { ReactNode } from 'react';
import KommerSnart from '../components/KommerSnart';

export default function Storybook(): ReactNode {
    return (
        <KommerSnart tittel="Storybook">
            Storybook er ikke tilgjengelig her ennå. Imens finner du alle komponentene med eksempler i dokumentasjonen.
        </KommerSnart>
    );
}
