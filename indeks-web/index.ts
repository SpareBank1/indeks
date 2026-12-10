import { IxCalendar } from './lib/components/calendar/IxCalendar.js';
import { IxCheckboxGroup } from './lib/components/checkbox-group/IxCheckboxGroup.js';
import { IxCombobox } from './lib/components/combobox/IxCombobox.js';
import { IxDateField } from './lib/components/date-field/IxDateField.js';
import { IxDropdown } from './lib/components/dropdown/IxDropdown.js';
import { IxField } from './lib/components/field/IxField.js';
import { IxIcon } from './lib/components/icon/IxIcon.js';
import type { IconName } from './lib/components/icon/IxIcon.js';
import { IxPhoneNumberField } from './lib/components/phone-number-field/IxPhoneNumberField.js';
import { IxPopover } from './lib/components/popover/IxPopover.js';
import { IxProgressBar } from './lib/components/progress-bar/IxProgressBar.js';
import { IxRadioGroup } from './lib/components/radio-group/IxRadioGroup.js';
import { IxTable } from './lib/components/table/IxTable.js';
import { IxTabs, IxTabList, IxTab, IxTabPanel } from './lib/components/tabs/IxTabs.js';
import { cn } from './lib/utils/cn.js';
import './lib/modal/modal.js';
import './lib/tooltip/tooltip.js';

customElements.define('ix-field', IxField);
customElements.define('ix-icon', IxIcon);
customElements.define('ix-radio-group', IxRadioGroup);
customElements.define('ix-checkbox-group', IxCheckboxGroup);
customElements.define('ix-calendar', IxCalendar);
customElements.define('ix-combobox', IxCombobox);
customElements.define('ix-date-field', IxDateField);
customElements.define('ix-dropdown', IxDropdown);
customElements.define('ix-phone-number-field', IxPhoneNumberField);
customElements.define('ix-popover', IxPopover);
customElements.define('ix-progress-bar', IxProgressBar);
customElements.define('ix-table', IxTable);
customElements.define('ix-tabs', IxTabs);
customElements.define('ix-tab-list', IxTabList);
customElements.define('ix-tab', IxTab);
customElements.define('ix-tab-panel', IxTabPanel);

// Eksponer cn globalt slik at web components og annen ikke-modul-kode kan bruke
// `cn(...)` uten import når indeks-web er lastet (f.eks. via CDN). Idempotent.
globalThis.cn = cn;

export { IxField };
export { IxIcon };
export { IxRadioGroup };
export { IxCheckboxGroup };
export { IxCalendar };
export { IxCombobox };
export { IxDateField };
export { IxDropdown };
export { IxPhoneNumberField };
export { IxPopover };
export { IxProgressBar };
export type { ProgressBarState } from './lib/components/progress-bar/IxProgressBar.js';
export { IxTable };
export { IX_TABLE_SORT_ICONS } from './lib/components/table/IxTable.js';
export type {
    IxTableSortDirection,
    IxTableSortChangeDetail,
    IxTableSelectionChangeDetail,
    IxTableExpandChangeDetail,
} from './lib/components/table/IxTable.js';
export { IxTabs, IxTabList, IxTab, IxTabPanel };
export { COMMON_ICON_NAMES } from './lib/components/icon/IxIcon.js';
export type { IconName, CommonIconName } from './lib/components/icon/IxIcon.js';

export { createPatternFormatter, createAmountFormatter, amountFormatterForLocale, registerFormat, resolveFormat, BUILTIN_FORMAT_NAMES } from './lib/components/field/formats.js';
export type { FieldFormatter, BuiltInFormatName } from './lib/components/field/formats.js';

export type { IndeksLocale } from './lib/utils/locale.js';

export { cn } from './lib/utils/cn.js';
export type { ClassValue, ClassDictionary } from './lib/utils/cn.js';

declare global {
    // Gjør bar `cn(...)` tilgjengelig uten import i web-kode. `var` er mønsteret
    // for å augmentere globalThis (jf. globalThis.cn-tilordningen over).
    var cn: (...inputs: import('./lib/utils/cn.js').ClassValue[]) => string;

    interface HTMLElementTagNameMap {
        'ix-field': IxField;
        'ix-icon': IxIcon;
        'ix-radio-group': IxRadioGroup;
        'ix-checkbox-group': IxCheckboxGroup;
        'ix-calendar': IxCalendar;
        'ix-combobox': IxCombobox;
        'ix-date-field': IxDateField;
        'ix-dropdown': IxDropdown;
        'ix-phone-number-field': IxPhoneNumberField;
        'ix-popover': IxPopover;
        'ix-progress-bar': IxProgressBar;
        'ix-table': IxTable;
        'ix-tabs': IxTabs;
        'ix-tab-list': IxTabList;
        'ix-tab': IxTab;
        'ix-tab-panel': IxTabPanel;
    }

    // eslint-disable-next-line @typescript-eslint/no-namespace
    namespace JSX {
        interface IntrinsicElements {
            'ix-field': { [key: string]: unknown; class?: string; children?: unknown };
            'ix-radio-group': {
                name?: string;
                disabled?: boolean | '';
                readonly?: boolean | '';
                required?: boolean | '';
                'data-orientation'?: 'vertical' | 'horizontal';
                'data-state'?: 'error' | 'readonly' | 'disabled';
                class?: string;
                children?: unknown;
            };
            'ix-checkbox-group': {
                name?: string;
                disabled?: boolean | '';
                readonly?: boolean | '';
                'data-state'?: 'error' | 'readonly' | 'disabled';
                class?: string;
                children?: unknown;
            };
            'ix-phone-number-field': {
                disabled?: boolean | '';
                readonly?: boolean | '';
                required?: boolean | '';
                'data-state'?: 'error' | 'readonly' | 'disabled';
                'data-locale'?: 'nb' | 'nn' | 'en';
                'data-countries'?: string;
                'data-country-code'?: string;
                'data-default-country-code'?: string;
                class?: string;
                children?: unknown;
            };
            'ix-calendar': {
                value?: string;
                'data-locale'?: 'nb' | 'nn' | 'en';
                min?: string;
                max?: string;
                'data-disabled-dates'?: string;
                'data-prev-label'?: string;
                'data-next-label'?: string;
                'data-month-label'?: string;
                'data-year-label'?: string;
                'data-today-label'?: string;
                class?: string;
            };
            'ix-combobox': {
                name?: string;
                multiple?: boolean | '';
                disabled?: boolean | '';
                readonly?: boolean | '';
                'data-no-hits-text'?: string;
                'data-arrow-hint-text'?: string;
                'data-remove-chip-label'?: string;
                'data-chips-label'?: string;
                'data-results-text'?: string;
                class?: string;
                children?: unknown;
            };
            'ix-date-field': {
                name?: string;
                min?: string;
                max?: string;
                value?: string;
                disabled?: boolean | '';
                readonly?: boolean | '';
                'data-open-label'?: string;
                'data-native-picker-mobile'?: boolean | '';
                class?: string;
                children?: unknown;
            };
            'ix-dropdown': {
                open?: boolean | '';
                placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
                'data-submenu'?: boolean | '';
            };
            'ix-popover': {
                open?: boolean | '';
                placement?: 'top' | 'bottom' | 'left' | 'right';
                'data-controlled'?: boolean | '';
                class?: string;
                children?: unknown;
            };
            'ix-icon': {
                name?: IconName;
                'data-size'?: 'sm' | 'md' | 'lg' | 'xl';
                'aria-label'?: string;
                'aria-labelledby'?: string;
                class?: string;
                style?: string | Record<string, string>;
            };
            'ix-progress-bar': {
                value?: number | string;
                'data-state'?: 'active' | 'success' | 'error';
                label?: string;
                'data-support-text'?: string;
                'data-show-value'?: boolean | '';
                'data-value-text'?: string;
                class?: string;
                style?: string | Record<string, string>;
            };
            'ix-table': {
                [key: string]: unknown;
                class?: string;
                'data-sticky'?: 'first' | 'last';
                'data-density'?: 'compact' | 'comfortable';
                'data-sort-controlled'?: boolean | '' | 'true';
                'sort-ascending-label'?: string;
                'sort-descending-label'?: string;
                'sort-none-label'?: string;
                'loading-label'?: string;
                children?: unknown;
            };
            'ix-tabs': { [key: string]: unknown; class?: string; children?: unknown };
            'ix-tab-list': { [key: string]: unknown; class?: string; children?: unknown };
            'ix-tab': {
                [key: string]: unknown;
                id?: string;
                'aria-selected'?: 'true' | 'false';
                'aria-controls'?: string;
                'aria-disabled'?: 'true' | 'false';
                'aria-label'?: string;
                class?: string;
                children?: unknown;
            };
            'ix-tab-panel': {
                [key: string]: unknown;
                id?: string;
                hidden?: boolean;
                'aria-labelledby'?: string;
                class?: string;
                children?: unknown;
            };
        }
    }
}
