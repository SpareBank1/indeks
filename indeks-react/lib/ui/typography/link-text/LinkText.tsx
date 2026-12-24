import { forwardRef } from 'react';
import type { ElementType, ForwardedRef, JSX, ComponentPropsWithoutRef } from 'react';
import { cn } from '../../../cn';
import type { ComponentSize } from '../../../types/types';

export type LinkTextProps<As extends ElementType = 'a'> = {
    as?: As;
    ref?: React.Ref<HTMLElement>;
    className?: string;
    size?: ComponentSize;
    underline?: boolean;
    isActive?: boolean;
} & ComponentPropsWithoutRef<As>;

interface LinkTextComponent {
    <As extends ElementType = 'a'>(props: LinkTextProps<As>): JSX.Element;
}

export const LinkText = forwardRef(function LinkText(
    props: LinkTextProps<ElementType>,
    ref: ForwardedRef<HTMLElement>
): JSX.Element {
    const { as: Component = 'a', size = 'md', underline = true, isActive = false, className, ...restProps } = props;

    return (
        <Component
            {...restProps}
            ref={ref}
            data-size={size}
            data-active={isActive || undefined}
            data-no-underline={!underline || undefined}
            className={cn('ix-link-text', className)}
        />
    );
}) as LinkTextComponent;
