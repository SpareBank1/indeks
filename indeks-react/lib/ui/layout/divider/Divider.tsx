import { cn } from '../../../cn';
import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ElementType, ForwardedRef, JSX } from 'react';

export type DividerProps<As extends ElementType = 'hr'> = {
    /** @default "hr" */
    as?: As;
    ref?: React.Ref<HTMLElement>;
    className?: string;
    /** `emphasis` gir et tydeligere skille. Settes som `data-variant`. @default "default" */
    variant?: 'default' | 'emphasis';
} & Omit<ComponentPropsWithoutRef<As>, 'children'>;

interface DividerComponent {
    <As extends ElementType = 'hr'>(props: DividerProps<As>): JSX.Element;
}

/**
 * Horisontal skillelinje. Rendres som `<hr>`, som allerede har rollen
 * `separator`. Andre elementer får rollen satt eksplisitt.
 */
export const Divider = forwardRef(function Divider(
    props: DividerProps<ElementType>,
    ref: ForwardedRef<HTMLElement>,
): JSX.Element {
    const { as: Component = 'hr', variant = 'default', className, ...restProps } = props;

    return (
        <Component
            role={Component === 'hr' ? undefined : 'separator'}
            {...restProps}
            ref={ref}
            className={cn('ix-divider', className)}
            data-variant={variant !== 'default' ? variant : undefined}
        />
    );
}) as DividerComponent;
