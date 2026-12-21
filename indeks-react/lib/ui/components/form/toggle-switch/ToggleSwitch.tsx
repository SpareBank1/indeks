import { forwardRef, useId, type ReactNode } from 'react';
import { cn } from '../../../../cn';

type ToggleSwitchName =
    | {
          /** Synlig label. Beskriv tilstanden som slås av eller på, f.eks. «Motta varsler». */
          label: ReactNode;
          /** Den synlige labelen er navnet, så `aria-label` ville overstyrt den (WCAG 2.5.3). */
          'aria-label'?: never;
      }
    | {
          label?: never;
          /** Tilgjengelig navn når labelen ikke er synlig. */
          'aria-label': string;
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
    Omit<React.InputHTMLAttributes<HTMLInputElement>, keyof ToggleSwitchOwnProps | 'label' | 'aria-label' | 'type' | 'role' | 'size'>;

export const ToggleSwitch = forwardRef<HTMLInputElement, ToggleSwitchProps>(function ToggleSwitch(
    { label, className, id, description, labelPlacement = 'left', disabled, ...inputAttrs },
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
                // oxlint-disable-next-line jsx-a11y/role-has-required-aria-props -- checked på en ekte checkbox gir aria-checked
                role="switch"
                id={inputId}
                disabled={disabled}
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
