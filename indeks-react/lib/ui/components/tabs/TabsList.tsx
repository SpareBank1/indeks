import type { IxTabList } from '@sb1/indeks-web';
import { forwardRef, type Ref, type HTMLAttributes, type JSX, type ReactNode } from 'react';

export type TabsListProps = {
    /** Fanene — `Tabs.Tab`-elementer. */
    children?: ReactNode;
    /**
     * Tilgjengelig navn på fane-lista (i18n — konsumenten oversetter). Anbefalt
     * når flere `Tabs` finnes på samme side, så skjermlesere kan skille dem.
     */
    ariaLabel?: string;
    className?: string;
} & HTMLAttributes<HTMLElement>;

/**
 * Beholderen for fanene. Rendres som `<ix-tab-list>`; web componenten setter
 * `role="tablist"` og `aria-orientation`, og håndterer tastaturnavigasjon.
 */
export const TabsList = forwardRef<HTMLElement, TabsListProps>(function TabsList(
    { children, ariaLabel, className, 'aria-label': nativeAriaLabel, ...rest },
    ref,
): JSX.Element {
    return (
        <ix-tab-list {...rest} ref={ref as Ref<IxTabList>} class={className} aria-label={ariaLabel ?? nativeAriaLabel}>
            {children}
        </ix-tab-list>
    );
});
