import { cn } from '../../../cn';
import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, JSX, ReactNode } from 'react';
import { Icon } from '../../icons';
import type { IconName } from '../../icons/icon-types';

export type RowLeadingProps = { className?: string } & Omit<ComponentPropsWithoutRef<'span'>, 'children'> &
    (
        | {
              variant: 'icon';
              icon: IconName;
              badgeIcon?: never;
              src?: never;
              alt?: never;
          }
        | {
              variant: 'icon-background';
              icon: IconName;
              /** Lite ikon nede til høyre, f.eks. `group` for en delt konto. Dekorativt. */
              badgeIcon?: IconName;
              src?: never;
              alt?: never;
          }
        | {
              variant: 'illustration' | 'image';
              src: string;
              /** Påkrevd. Bruk `alt=""` når bildet bare er pynt. */
              alt: string;
              icon?: never;
              badgeIcon?: never;
          }
    );

/** Ikon, ikon på flate, illustrasjon eller bilde foran innholdet. Ikonene er dekorative. */
export const RowLeading = forwardRef<HTMLSpanElement, RowLeadingProps>(function RowLeading(
    { variant, icon, badgeIcon, src, alt, className, ...rest },
    ref,
): JSX.Element {
    let content: ReactNode;
    if (variant === 'icon' || variant === 'icon-background') {
        content = (
            <>
                <Icon name={icon} aria-hidden />
                {variant === 'icon-background' && badgeIcon && (
                    <span className="ix-row__leading-badge">
                        <Icon name={badgeIcon} aria-hidden />
                    </span>
                )}
            </>
        );
    } else {
        content = <img src={src} alt={alt} />;
    }
    return (
        <span {...rest} ref={ref} className={cn('ix-row__leading', className)} data-variant={variant}>
            {content}
        </span>
    );
});
