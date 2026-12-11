import type { ComponentProps } from 'react';
import MDXComponents from '@theme-original/MDXComponents';
import { MobilbankOnly } from '@site/src/components/MobilbankOnly';
import IconAnalyseTable from '@site/src/components/IconAnalyseTable';
import { Diskuter } from '@site/src/components/Diskuter';
import FfeMigreringBoks from '@site/src/components/FfeMigreringBoks';

const H1 = MDXComponents.h1;

// FFE-migreringen står rett under tittelen, der leseren ser den uten at den skyver innholdet ned.
function TittelMedFfe(props: ComponentProps<typeof H1>) {
    return (
        <>
            <H1 {...props} />
            <FfeMigreringBoks />
        </>
    );
}

// Registrerer egne komponenter slik at MDX-forfattere kan bruke dem uten import.
export default {
    ...MDXComponents,
    h1: TittelMedFfe,
    MobilbankOnly,
    IconAnalyseTable,
    Diskuter,
};
