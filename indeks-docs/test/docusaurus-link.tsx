import type { ReactNode } from 'react';

// @docusaurus/Link finnes bare i Docusaurus-bygget. I testene holder en vanlig lenke.
export default function Link({ to, children }: { to: string; children?: ReactNode }) {
    return <a href={to}>{children}</a>;
}
