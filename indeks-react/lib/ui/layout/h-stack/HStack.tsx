import { cn } from '../../../cn';
import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ElementType, ForwardedRef, JSX, ReactNode } from 'react';
import type { GapSize } from '../../../types/types';

export type HStackAlign = 'start' | 'center' | 'end' | 'stretch';

export type HStackProps<As extends ElementType = 'div'> = {
    as?: As;
    ref?: React.Ref<HTMLElement>;
    children?: ReactNode;
    className?: string;
    align?: HStackAlign;
    gap?: GapSize;
} & Omit<ComponentPropsWithoutRef<As>, 'as'>;

interface HStackComponent {
    <As extends ElementType = 'div'>(props: HStackProps<As>): JSX.Element;
}

export const HStack = forwardRef(function HStack(
    {
        as,
        children,
        className,
        align = 'center',
        gap,
        ...restProps
    }: HStackProps<ElementType>,
    ref: ForwardedRef<HTMLElement>,
): JSX.Element {
    if (as) {
        const Component = as as ElementType;
        const alignClass = align === 'center' ? 'ix-stack-horizontal' : `ix-stack-horizontal-${align}`;
        const gapClass = gap ? `ix-gap-${gap}` : undefined;
        return (
            <Component ref={ref} className={cn('ix-stack', alignClass, gapClass, className)} {...restProps}>
                {children}
            </Component>
        );
    }
    return (
        <ix-stack ref={ref} horizontal={align === 'center' ? true : align} gap={gap} class={className} {...restProps}>
            {children}
        </ix-stack>
    );
}) as HStackComponent;
