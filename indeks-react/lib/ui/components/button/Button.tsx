import { createTexts } from '@sb1/indeks-locale';
import { useLocale } from '@sb1/indeks-locale/react';
import { cn } from '../../../cn';
import { forwardRef, useCallback, useRef } from 'react';
import type {
    ButtonHTMLAttributes,
    ComponentPropsWithRef,
    ElementType,
    FC,
    JSX,
    ReactNode,
    RefAttributes,
} from 'react';
import { Spinner } from '../spinner/Spinner';

const TEXTS = createTexts({
    loading: { nb: 'Laster', nn: 'Lastar', en: 'Loading' },
});

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    /** Viser spinner og deaktiverer knappen. */
    loading?: boolean;
    /** Overstyrer navnet på knappen mens den laster. @default «Laster» på språket fra `lang` */
    loadingLabel?: string;
    /** Visuell variant. @default "primary" */
    variant?: 'primary' | 'secondary' | 'tertiary';
    /** Bruk fare-farger for destruktive handlinger. */
    danger?: boolean;
    /** @default "md" */
    size?: 'sm' | 'md' | 'lg';
    /** @default "auto" */
    width?: 'full' | 'auto';
    /** Gjør knappen rund — bruk kun når innholdet er et enkelt ikon. Krever aria-label. */
    iconOnly?: boolean;
    children?: ReactNode;
    /** Render som annet element eller komponent, f.eks. "a". */
    as?: ElementType;
};

interface OverridableComponent<Component, Element extends HTMLElement> {
    (props: Component & RefAttributes<Element>): ReturnType<FC>;
    <As extends ElementType>(
        props: { as: As } & Component & Omit<ComponentPropsWithRef<As>, keyof Component | 'as'>
    ): ReturnType<FC>;
}

export const Button: OverridableComponent<ButtonProps, HTMLButtonElement> = forwardRef<HTMLButtonElement, ButtonProps>(
    function Button(
        {
            as,
            children,
            variant = 'primary',
            danger = false,
            loading = false,
            loadingLabel,
            size = 'md',
            width = 'auto',
            iconOnly = false,
            type,
            disabled,
            className,
            'aria-label': ariaLabel,
            ...props
        },
        ref
    ): JSX.Element {
        const Component = (as ?? 'button') as ElementType;
        const buttonRef = useRef<HTMLElement>(null);
        const setRef = useCallback(
            (node: HTMLElement | null) => {
                buttonRef.current = node;
                if (typeof ref === 'function') ref(node as HTMLButtonElement | null);
                else if (ref) ref.current = node as HTMLButtonElement | null;
            },
            [ref]
        );
        const texts = TEXTS(useLocale(buttonRef));
        return (
            <Component
                ref={setRef}
                className={cn('ix-button', width === 'full' && 'ix-w-full', className)}
                data-variant={variant}
                data-size={size !== 'md' ? size : undefined}
                data-danger={danger ? 'true' : undefined}
                data-loading={loading ? 'true' : undefined}
                data-icon-only={iconOnly ? '' : undefined}
                aria-label={loading ? (loadingLabel ?? texts.loading) : ariaLabel}
                disabled={loading ? true : disabled}
                type={Component === 'button' ? (type ?? 'button') : type}
                {...props}
            >
                {loading && <Spinner aria-hidden className="ix-button__spinner" />}
                <span className="ix-button__content">{children}</span>
            </Component>
        );
    }
);
