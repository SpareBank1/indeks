import { type ReactNode } from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';
// ColorModeProvider er kun eksportert fra /internal - ingen offentlig entrypoint.
// OriginalPlaygroundProvider bruker usePrismTheme() som krever ColorModeProvider,
// men BrowserOnly-wrapperen gjør at context ikke er tilgjengelig.
// Pinnet til @docusaurus/theme-common@^3.10.2 — verifiser ved oppgradering.
import { ColorModeProvider } from '@docusaurus/theme-common/internal';
import OriginalPlaygroundProvider from '@theme-original/Playground/Provider';
import type { Props } from '@theme/Playground/Provider';
import { htmlAttrsToJsx } from './htmlToJsx';

// Eksemplet rendres bare i nettleseren. Koden ligger skjult i den bygde HTML-en, så
// llms-full.txt og søket får den med. `className` (language-*) kommer fra MDX, men er
// ikke i typen.
function Fallback({ code, className }: { code: string | undefined; className?: string }): ReactNode {
    return (
        <pre hidden>
            <code className={className}>{code}</code>
        </pre>
    );
}

export default function PlaygroundProvider(props: Props): ReactNode {
    const transformCode = props.transformCode ?? ((code: string) => `${htmlAttrsToJsx(code)};`);
    const { className } = props as Props & { className?: string };
    return (
        <BrowserOnly fallback={<Fallback code={props.code} className={className} />}>
            {() => (
                <ColorModeProvider>
                    <OriginalPlaygroundProvider {...props} transformCode={transformCode} />
                </ColorModeProvider>
            )}
        </BrowserOnly>
    );
}
