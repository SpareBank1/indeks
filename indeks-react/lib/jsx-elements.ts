// Typene for ix-*-elementene i React.JSX. Ligger i en .ts-fil, ikke i en .d.ts,
// fordi .d.ts-filer ikke kommer med i dist. main.ts eksporterer
// IndeksIntrinsicElements, så fila og utvidelsen følger med typene til den som
// bruker pakka.

import type {
    IxCalendar,
    IxCheckboxGroup,
    IxCombobox,
    IxDateField,
    IxDropdown,
    IxField,
    IxIcon,
    IxPhoneNumberField,
    IxPopover,
    IxProgressBar,
    IxRadioGroup,
    IxTable,
    IxTabs,
    IxTabList,
    IxTab,
    IxTabPanel,
} from '@sb1/indeks-web';
import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import type { IconName } from './ui/icons/icon-types';
import type { GapSize } from './types/types';

/** Typene for `ix-*`-elementene i JSX. React.JSX.IntrinsicElements arver dem. */
export interface IndeksIntrinsicElements {
    'ix-field': DetailedHTMLProps<HTMLAttributes<IxField>, IxField> & {
        class?: string;
        tooltip?: string;
        'tooltip-label'?: string;
        'tooltip-placement'?: string;
    };
    'ix-calendar': DetailedHTMLProps<HTMLAttributes<IxCalendar>, IxCalendar> & {
        class?: string;
        value?: string;
        min?: string;
        max?: string;
        'data-disabled-dates'?: string;
        'data-prev-label'?: string;
        'data-next-label'?: string;
        'data-month-label'?: string;
        'data-year-label'?: string;
        'data-today-label'?: string;
    };
    'ix-icon': DetailedHTMLProps<HTMLAttributes<IxIcon>, IxIcon> & {
        name?: IconName;
        'data-size'?: 'sm' | 'md' | 'lg' | 'xl';
        'aria-label'?: string;
        'aria-labelledby'?: string;
        class?: string;
    };
    'ix-radio-group': DetailedHTMLProps<HTMLAttributes<IxRadioGroup>, IxRadioGroup> & {
        name?: string;
        class?: string;
        disabled?: boolean | '';
        readonly?: boolean | '';
        required?: boolean | '';
        'data-orientation'?: 'vertical' | 'horizontal';
        'data-state'?: 'error' | 'readonly' | 'disabled';
    };
    'ix-checkbox-group': DetailedHTMLProps<HTMLAttributes<IxCheckboxGroup>, IxCheckboxGroup> & {
        name?: string;
        class?: string;
        disabled?: boolean | '';
        readonly?: boolean | '';
        'data-state'?: 'error' | 'readonly' | 'disabled';
    };
    'ix-combobox': DetailedHTMLProps<HTMLAttributes<IxCombobox>, IxCombobox> & {
        name?: string;
        class?: string;
        multiple?: boolean | '';
        disabled?: boolean | '';
        readonly?: boolean | '';
        'data-state'?: 'error' | 'readonly' | 'disabled';
        'data-no-hits-text'?: string;
        'data-arrow-hint-text'?: string;
        'data-remove-chip-label'?: string;
        'data-chips-label'?: string;
        'data-results-text'?: string;
    };
    'ix-date-field': DetailedHTMLProps<HTMLAttributes<IxDateField>, IxDateField> & {
        name?: string;
        class?: string;
        min?: string;
        max?: string;
        value?: string;
        disabled?: boolean | '';
        readonly?: boolean | '';
        'data-state'?: 'error' | 'readonly' | 'disabled';
        'data-disabled-dates'?: string;
        'data-picker'?: 'auto' | 'native' | 'calendar';
        'data-open-label'?: string;
        'data-dialog-label'?: string;
        'data-native-picker-mobile'?: boolean | '';
    };
    'ix-dropdown': DetailedHTMLProps<HTMLAttributes<IxDropdown>, IxDropdown> & {
        class?: string;
        open?: '' | boolean;
        placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
        'data-submenu'?: '' | boolean;
    };
    'ix-popover': DetailedHTMLProps<HTMLAttributes<IxPopover>, IxPopover> & {
        class?: string;
        open?: '' | boolean;
        placement?: 'top' | 'bottom' | 'left' | 'right';
        'data-controlled'?: '' | boolean;
    };
    'ix-phone-number-field': DetailedHTMLProps<HTMLAttributes<IxPhoneNumberField>, IxPhoneNumberField> & {
        class?: string;
        disabled?: boolean | '';
        readonly?: boolean | '';
        required?: boolean | '';
        'data-state'?: 'error' | 'readonly' | 'disabled';
    };
    'ix-progress-bar': DetailedHTMLProps<HTMLAttributes<IxProgressBar>, IxProgressBar> & {
        value?: number;
        class?: string;
        'data-state'?: 'active' | 'success' | 'error';
        label?: string;
        'data-support-text'?: string;
        'data-show-value'?: boolean | '';
        'data-value-text'?: string;
    };
    'ix-table': DetailedHTMLProps<HTMLAttributes<IxTable>, IxTable> & {
        class?: string;
        'data-sticky'?: 'first' | 'last';
        'data-density'?: 'compact' | 'comfortable';
        'data-sort-controlled'?: boolean | '' | 'true';
        'sort-ascending-label'?: string;
        'sort-descending-label'?: string;
        'sort-none-label'?: string;
        'loading-label'?: string;
    };
    'ix-tabs': DetailedHTMLProps<HTMLAttributes<IxTabs>, IxTabs> & {
        class?: string;
    };
    'ix-tab-list': DetailedHTMLProps<HTMLAttributes<IxTabList>, IxTabList> & {
        class?: string;
        'aria-label'?: string;
    };
    'ix-tab': DetailedHTMLProps<HTMLAttributes<IxTab>, IxTab> & {
        class?: string;
        'data-value'?: string;
        'aria-selected'?: 'true' | 'false';
        'aria-disabled'?: 'true' | 'false';
        'aria-label'?: string;
    };
    'ix-tab-panel': DetailedHTMLProps<HTMLAttributes<IxTabPanel>, IxTabPanel> & {
        class?: string;
        'data-value'?: string;
        hidden?: boolean;
    };
    'ix-stack': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        class?: string;
        horizontal?: boolean | 'center' | 'start' | 'end' | 'stretch';
        vertical?: 'center' | 'end' | 'stretch';
        reverse?: boolean;
        nowrap?: boolean;
        gap?: GapSize;
    };
    'ix-grid': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        class?: string;
        cols?: string;
        rows?: string;
        gap?: GapSize;
        align?: 'start' | 'end' | 'center' | 'stretch';
        justify?: 'start' | 'end' | 'center' | 'stretch';
        inline?: '' | boolean;
    };
}

declare module 'react' {
    // oxlint-disable-next-line typescript/no-namespace -- Reacts JSX er et namespace, og det må utvides som et
    namespace JSX {
        // oxlint-disable-next-line typescript/no-empty-object-type -- utvidelsen må være et interface som slås sammen med Reacts
        interface IntrinsicElements extends IndeksIntrinsicElements {}
    }
}
