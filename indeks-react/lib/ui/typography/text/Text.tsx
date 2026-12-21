import { cn } from '../../../cn';
import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ElementType, ForwardedRef, JSX, ReactNode } from 'react';
export type TextProps<As extends ElementType> = {
    /** Elementtypen som skal brukes - standard er 'p' */
    as?: As;
    ref?: React.Ref<HTMLElement>;
    /** Innholdet som skal vises i tekst-komponenten */
    children?: ReactNode;
    /** Ekstra CSS-klasser som skal legges til komponenten */
    className?: string;
    /** Tekststørrelse - standard er 'md' */
    size?: '2xl' | 'xl' | 'lg' | 'md' | 'sm' | 'xs';
    /** Spacing under teksten/avsnittet */
    addRecommendedSpacing?: boolean;
    /** Brukes når teksten strekker seg over flere linjer. Øker linjehøyden for bedre lesbarhet */
    long?: boolean;
} & ComponentPropsWithoutRef<As>;

interface TextComponent {
    <As extends ElementType = 'p'>(props: TextProps<As>): JSX.Element;
}

export const Text = forwardRef(function Text(
    props: TextProps<ElementType>,
    ref: ForwardedRef<HTMLElement>
): JSX.Element {
    const {
        as: Component = 'p',
        className,
        addRecommendedSpacing,
        long,
        size = 'md',
        ...restProps
    } = {
        ...props,
    };

    return (
        <Component
            {...restProps}
            ref={ref}
            data-size={size}
            data-long={long || undefined}
            className={cn('ix-text', { 'ix-mb-md': addRecommendedSpacing }, className)}
        />
    );
}) as TextComponent;
