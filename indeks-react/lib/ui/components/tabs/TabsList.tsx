import type { IxTabList } from '@sb1/indeks-web';
import { forwardRef, type Ref, type HTMLAttributes, type JSX, type ReactNode } from 'react';

export type TabsListProps = {
    /** Fanene — `Tabs.Tab`-elementer. */
    children?: ReactNode;
    className?: string;
} & HTMLAttributes<HTMLElement>;

/**
 * Beholderen for fanene. Rendres som `<ix-tab-list>`; web componenten setter
 * `role="tablist"` og `aria-orientation`, og håndterer tastaturnavigasjon.
 */
export const TabsList = forwardRef<HTMLElement, TabsListProps>(function TabsList(
    { children, className, 'aria-label': ariaLabel, ...rest },
    ref,
): JSX.Element {
    return (
        <ix-tab-list {...rest} ref={ref as Ref<IxTabList>} class={className} aria-label={ariaLabel}>
            {children}
        </ix-tab-list>
    );
});
