import { forwardRef, useId, type ReactNode } from 'react';
import { cn } from '../../../../cn';

type ToggleSwitchName =
    | {
          /** Synlig label. Beskriv tilstanden som slås av eller på, f.eks. «Motta varsler». */
          label: ReactNode;
          /** Den synlige labelen er navnet, så `aria-label` ville overstyrt den (WCAG 2.5.3). */
          ariaLabel?: never;
      }
    | {
          label?: never;
          /** Tilgjengelig navn når labelen ikke er synlig. */
          ariaLabel: string;
      };

type ToggleSwitchOwnProps = {
    /** CSS-klasse på `.ix-toggle-switch`, også når `description` pakker den i `<ix-field>`. */
    className?: string;
    /** Hjelpetekst under labelen. */
    description?: string;
    /** Hvilken side av switchen labelen står på. @default "left" */
    labelPlacement?: 'left' | 'right';
};

export type ToggleSwitchProps = ToggleSwitchName &
    ToggleSwitchOwnProps &
    Omit<React.InputHTMLAttributes<HTMLInputElement>, keyof ToggleSwitchOwnProps | 'label' | 'type' | 'role' | 'size'>;

export const ToggleSwitch = forwardRef<HTMLInputElement, ToggleSwitchProps>(function ToggleSwitch(
    { label, ariaLabel, className, id, description, labelPlacement = 'left', disabled, 'aria-label': nativeAriaLabel, ...inputAttrs },
    ref
) {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    const toggleSwitch = (
        <div
            className={cn('ix-toggle-switch', className)}
            data-label-placement={labelPlacement === 'right' ? 'right' : undefined}
        >
            <input
                ref={ref}
                {...inputAttrs}
                type="checkbox"
                role="switch"
                id={inputId}
                disabled={disabled}
                aria-label={ariaLabel ?? nativeAriaLabel}
            />
            <label htmlFor={inputId}>{label}</label>
            {description && <span data-field="description">{description}</span>}
        </div>
    );

    if (description) {
        return (
            <ix-field data-disabled={disabled || undefined}>
                {toggleSwitch}
            </ix-field>
        );
    }

    return toggleSwitch;
});
