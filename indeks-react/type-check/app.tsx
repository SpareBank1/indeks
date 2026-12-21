// Typesjekker den bygde pakka slik en app gjør det: React 19 og uten
// skipLibCheck. Importen går til dist via `exports` i package.json.
import { Combobox, Heading, Icon, TextField } from '@sb1/indeks-react';

export const App = () => (
    <>
        <Heading as="h1">Hei</Heading>
        <Icon name="home" aria-label="Hjem" />
        <TextField label="Navn" />
        <Combobox label="Land" options={[{ value: 'no', label: 'Norge' }]} />
        <ix-icon name="home" />
    </>
);
