import { cn } from '../../../cn';
import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ElementType, ForwardedRef, JSX, ReactNode } from 'react';
import type { GapSize } from '../../../types/types';

export type VStackAlign = 'start' | 'center' | 'end' | 'stretch';

export type VStackProps<As extends ElementType = 'div'> = {
    as?: As;
    ref?: React.Ref<HTMLElement>;
    children?: ReactNode;
    className?: string;
    align?: VStackAlign;
    gap?: GapSize;
} & Omit<ComponentPropsWithoutRef<As>, 'as'>;

interface VStackComponent {
    <As extends ElementType = 'div'>(props: VStackProps<As>): JSX.Element;
}

export const VStack = forwardRef(function VStack(
    {
        as,
        children,
        className,
        align = 'start',
        gap,
        ...restProps
    }: VStackProps<ElementType>,
    ref: ForwardedRef<HTMLElement>,
): JSX.Element {
    if (as) {
        const Component = as as ElementType;
        const alignClass = align === 'start' ? undefined : `ix-stack-vertical-${align}`;
        const gapClass = gap ? `ix-gap-${gap}` : undefined;
        return (
            <Component ref={ref} className={cn('ix-stack', alignClass, gapClass, className)} {...restProps}>
                {children}
            </Component>
        );
    }
    const vertical = align === 'start' ? undefined : align;
    return (
        <ix-stack ref={ref} vertical={vertical} gap={gap} class={className} {...restProps}>
            {children}
        </ix-stack>
    );
}) as VStackComponent;
