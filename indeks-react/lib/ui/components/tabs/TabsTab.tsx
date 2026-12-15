import type { IxTab } from '@sb1/indeks-web';
import { forwardRef, type Ref, useContext, type HTMLAttributes, type JSX, type ReactNode } from 'react';
import { TabsContext } from './TabsContext';

export type TabsTabProps = {
    /**
     * Verdien som knytter fanen til sitt `Tabs.Panel` (samme `value`). Påkrevd
     * og unik innenfor samme `Tabs`.
     */
    value: string;
    /** Fane-etiketten — tekst, ikon, eller ikon + tekst. */
    children?: ReactNode;
    /**
     * Tilgjengelig navn når fanen kun viser et ikon (i18n — konsumenten
     * oversetter). Uten synlig tekst må dette settes.
     */
    ariaLabel?: string;
    className?: string;
} & Omit<HTMLAttributes<HTMLElement>, 'aria-selected' | 'aria-disabled'> & {
    /** Deaktivert fane. */
    'aria-disabled'?: 'true' | 'false';
};

/**
 * En enkelt fane i `Tabs.List`. Rendres som `<ix-tab>`; web componenten setter
 * `role`, roving `tabindex` og styrer aktiv-tilstand. React setter kun initial
 * `aria-selected` (fra `Tabs`' start-verdi) og bærer `value` via `data-value`
 * slik at `Tabs` kan mappe tilbake til verdien i sin change-bro.
 */
export const TabsTab = forwardRef<HTMLElement, TabsTabProps>(function TabsTab(
    { value, children, ariaLabel, className, 'aria-label': nativeAriaLabel, ...rest },
    ref,
): JSX.Element {
    const ctx = useContext(TabsContext);
    const selected = ctx?.initialValue === value;

    return (
        <ix-tab
            {...rest}
            ref={ref as Ref<IxTab>}
            class={className}
            data-value={value}
            aria-selected={selected ? 'true' : 'false'}
            aria-label={ariaLabel ?? nativeAriaLabel}
        >
            {children}
        </ix-tab>
    );
});
