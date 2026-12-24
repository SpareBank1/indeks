import CodeBlock from '@theme/CodeBlock';
import { usePackageVersion } from './PackageVersion';

// Kodeblokker med versjonen injisert inn i selve strengen — slik at
// Docusaurus' <CodeBlock> rendrer dem med syntax-highlight og kopier-knapp.
// MDX ```html-fence kan ikke ta en React-komponent som del av innholdet,
// derfor gjøres interpoleringen her i TSX.

export const CssImportBlock = () => {
    const version = usePackageVersion('css');
    return (
        <CodeBlock language="css">
            {`@import url('https://cdn.sparebank1.no/indeks/css/${version}/index.css');`}
        </CodeBlock>
    );
};

export const WebScriptBlock = () => {
    const version = usePackageVersion('web');
    return (
        <CodeBlock language="html">
            {`<script type="module" src="https://cdn.sparebank1.no/indeks/web/${version}/index.js"></script>`}
        </CodeBlock>
    );
};

export const ShadowRootBlock = () => {
    const css = usePackageVersion('css');
    const web = usePackageVersion('web');
    return (
        <CodeBlock language="js">
            {`import { observeRoot } from 'https://cdn.sparebank1.no/indeks/web/${web}/index.js';

const root = document.getElementById('app').attachShadow({ mode: 'open' });
observeRoot(root);
root.innerHTML = \`
    <link rel="stylesheet" href="https://cdn.sparebank1.no/indeks/css/${css}/index.css" />
    <div class="ix-body">…</div>
\`;`}
        </CodeBlock>
    );
};

export const ShadowRootReactBlock = () => {
    const css = usePackageVersion('css');
    return (
        <CodeBlock language="tsx">
            {`import { observeRoot } from '@sb1/indeks-react';
import { createRoot } from 'react-dom/client';

const root = document.getElementById('app')!.attachShadow({ mode: 'open' });
observeRoot(root);

const link = document.createElement('link');
link.rel = 'stylesheet';
link.href = 'https://cdn.sparebank1.no/indeks/css/${css}/index.css';
const app = document.createElement('div');
app.className = 'ix-body';
root.append(link, app);

createRoot(app).render(<App />);`}
        </CodeBlock>
    );
};
