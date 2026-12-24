import { IxCalendar } from './lib/components/calendar/IxCalendar.js';
import { IxCheckboxGroup } from './lib/components/checkbox-group/IxCheckboxGroup.js';
import { IxCombobox } from './lib/components/combobox/IxCombobox.js';
import { IxDateField } from './lib/components/date-field/IxDateField.js';
import { IxDropdown } from './lib/components/dropdown/IxDropdown.js';
import { IxField } from './lib/components/field/IxField.js';
import { IxIcon } from './lib/components/icon/IxIcon.js';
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

export { observeRoot } from './lib/roots.js';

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
}
