import type { IxTabPanel } from '@sb1/indeks-web';
import { forwardRef, type Ref, useContext, type HTMLAttributes, type JSX, type ReactNode } from 'react';
import { TabsContext } from './TabsContext';

export type TabsPanelProps = {
    /** Verdien som knytter panelet til sitt `Tabs.Tab` (samme `value`). */
    value: string;
    /** Innholdet som vises når fanen med samme `value` er valgt. */
    children?: ReactNode;
    className?: string;
} & Omit<HTMLAttributes<HTMLElement>, 'hidden'>;

/**
 * Innholdspanelet for én fane. Rendres som `<ix-tab-panel>`; web componenten
 * setter `role`, kobler `aria-labelledby` til fanen og styrer synlighet
 * (`hidden`). React setter kun initial `hidden` (fra `Tabs`' start-verdi) og
 * `data-value` for kobling.
 */
export const TabsPanel = forwardRef<HTMLElement, TabsPanelProps>(function TabsPanel(
    { value, children, className, ...rest },
    ref,
): JSX.Element {
    const ctx = useContext(TabsContext);
    const selected = ctx?.initialValue === value;

    return (
        <ix-tab-panel {...rest} ref={ref as Ref<IxTabPanel>} class={className} data-value={value} hidden={!selected}>
            {children}
        </ix-tab-panel>
    );
});
