import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, JSX, ReactNode } from 'react';

export type AccordionItemProps = {
    /**
     * Innholdet i seksjonen — forventer en `Accordion.Header` (først) og en
     * `Accordion.Content`.
     */
    children?: ReactNode;
    /**
     * Start seksjonen åpen. Speiler native `<details open>`. @default false
     */
    defaultOpen?: boolean;
    className?: string;
} & Omit<ComponentPropsWithoutRef<'details'>, 'open'>;

/**
 * En enkelt seksjon i en `Accordion`. Rendres som et native `<details>`.
 * Forventer `Accordion.Header` som første barn (klikkflaten / `<summary>`) og
 * `Accordion.Content` etter den.
 */
export const AccordionItem = forwardRef<HTMLDetailsElement, AccordionItemProps>(function AccordionItem(
    { children, defaultOpen = false, className, ...rest },
    ref,
): JSX.Element {
    return (
        <details
            {...rest}
            ref={ref}
            className={className}
            // Start-tilstand; native <details> styrer videre. `|| undefined`
            // holder attributtet ute av DOM når lukket.
            open={defaultOpen || undefined}
        >
            {children}
        </details>
    );
});
