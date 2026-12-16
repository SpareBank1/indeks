import { cn } from '../../cn';
import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ElementType, ForwardedRef, JSX } from 'react';
import type { IconName } from './icon-types';

export type IconProps<As extends ElementType> = {
    as?: As;
    ref?: React.Ref<HTMLElement>;
    className?: string;
    /** Setter role="img" og fjerner aria-hidden. Utelat for dekorative ikoner — de blir aria-hidden automatisk. */
    'aria-label'?: string;
    /** Trengs normalt ikke — ikonet blir aria-hidden automatisk når `aria-label` er utelatt. */
    'aria-hidden'?: boolean | 'true' | 'false';

    size?: 'sm' | 'md' | 'lg' | 'xl';
    /** Material Design-ikonnavn (f.eks. `"home"`). Vanlige SB1-ikoner autofullføres; alle andre MD-navn godtas også. */
    name: IconName;
} & Omit<ComponentPropsWithoutRef<'span'>, 'className' | 'aria-hidden' | 'children'>;

interface IconComponent {
    <As extends ElementType = 'ix-icon'>(props: IconProps<As>): JSX.Element;
}

export const Icon = forwardRef(function Icon(
    props: IconProps<ElementType>,
    ref: ForwardedRef<HTMLElement>,
): JSX.Element {
    const {
        as: Component = 'ix-icon',
        className,
        name,
        size = 'md',
        ...restProps
    } = props;

    return (
        <Component
            {...restProps}
            ref={ref}
            name={name}
            data-size={size !== 'md' ? size : undefined}
            className={cn('ix-icon', className)}
        />
    );
}) as IconComponent;
