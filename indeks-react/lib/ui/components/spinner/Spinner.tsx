import { createTexts } from '@sb1/indeks-locale';
import { useLocale } from '@sb1/indeks-locale/react';
import { forwardRef, useCallback, useRef, type ComponentPropsWithoutRef, type JSX } from 'react';
import { cn } from '../../../cn';
import type { ComponentSize } from '../../../types/types';

const TEXTS = createTexts({
    loading: { nb: 'Laster...', nn: 'Lastar...', en: 'Loading...' },
});

export type SpinnerProps = {
    className?: string;
    /** Synlig tekst under hjulet */
    label?: string;
    /** Tilgjengelig navn for skjermlesere. Overstyrer label. @default «Laster...» på språket fra `lang` */
    loadingLabel?: string;
    size?: ComponentSize;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

export const Spinner = forwardRef<HTMLDivElement, SpinnerProps>(function Spinner(
    { className, label, loadingLabel, size = 'md', ...rest },
    ref,
): JSX.Element {
    const divRef = useRef<HTMLDivElement>(null);
    const setRef = useCallback(
        (node: HTMLDivElement | null) => {
            divRef.current = node;
            if (typeof ref === 'function') ref(node);
            else if (ref) ref.current = node;
        },
        [ref],
    );
    const texts = TEXTS(useLocale(divRef));

    return (
        <div
            role="status"
            aria-label={loadingLabel ?? label ?? texts.loading}
            className={cn('ix-spinner', className)}
            data-size={size}
            {...rest}
            ref={setRef}
        >
            {label}
        </div>
    );
});
