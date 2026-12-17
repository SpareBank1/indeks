import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.
 */
const sidebars: SidebarsConfig = {
    // Design system sidebar
    designSidebar: [
        'hjem',
        {
            type: 'category',
            label: 'Kom i gang',
            collapsed: false,
            items: [
                'kom-i-gang/designer',
                'kom-i-gang/utvikler',
                'kom-i-gang/testing',
                'kom-i-gang/nettleserstotte',
                'kom-i-gang/sprak',
                {
                    type: 'category',
                    label: 'Migrering fra FFE',
                    link: { type: 'doc', id: 'kom-i-gang/migrering' },
                    items: ['kom-i-gang/migrering-komponenter'],
                },
                {
                    type: 'category',
                    label: 'Endringslogg',
                    link: { type: 'doc', id: 'endringslogg/index' },
                    items: [
                        'endringslogg/indeks-css',
                        'endringslogg/indeks-react',
                        'endringslogg/indeks-web',
                        'endringslogg/indeks-tokens',
                        'endringslogg/indeks-utils',
                        'endringslogg/indeks-locale',
                    ],
                },
                'kom-i-gang/kontakt',
                'kom-i-gang/bidra',
            ],
        },
        {
            type: 'category',
            label: 'Design-tokens',
            collapsed: true,
            items: [
                'grunnleggende/tokens/introduksjon',
                {
                    type: 'category',
                    label: 'Farger',
                    items: [
                        'grunnleggende/tokens/fargeskalaer',
                        'grunnleggende/tokens/farger-web',
                        'grunnleggende/tokens/farger-native',
                    ],
                },
                'grunnleggende/tokens/spacing',
                'grunnleggende/tokens/border',
                'grunnleggende/tokens/z-index',
                'grunnleggende/tokens/tailwind',
            ],
        },
        {
            type: 'category',
            label: 'Retningslinjer',
            collapsed: true,
            items: [
                { type: 'doc', id: 'grunnleggende/typografi', label: 'Typografi og fonter' },
                { type: 'doc', id: 'retningslinjer/farger/farger', label: 'Fargebruk' },
                'retningslinjer/farger/fargemodus',
                'retningslinjer/mobil-forst',
                { type: 'doc', id: 'grunnleggende/native', label: 'Native i hybridapp' },
            ],
        },
        {
            type: 'category',
            label: 'Mønstre',
            collapsed: true,
            items: [
                'monstre-og-maler/layout',
                'monstre-og-maler/spacing',
                'monstre-og-maler/deaktiverte-tilstander',
                'monstre-og-maler/form-validering',
            ],
        },
        {
            type: 'category',
            label: 'Komponenter',
            link: { type: 'doc', id: 'komponenter/index' },
            collapsed: true,
            items: [
                'komponenter/accordion',
                'komponenter/button',
                'komponenter/card',
                'komponenter/skjema/checkbox',
                {
                    type: 'category',
                    label: 'CheckboxGroup',
                    link: { type: 'doc', id: 'komponenter/skjema/checkbox-group' },
                    items: ['komponenter/skjema/checkbox-group-designvalg'],
                },
                {
                    type: 'category',
                    label: 'Chip',
                    link: { type: 'doc', id: 'komponenter/chip' },
                    items: [
                        'komponenter/chip/button',
                        'komponenter/chip/removable',
                        'komponenter/chip/radio',
                        'komponenter/chip/checkbox',
                    ],
                },
                {
                    type: 'category',
                    label: 'Combobox',
                    link: { type: 'doc', id: 'komponenter/skjema/combobox' },
                    items: ['komponenter/skjema/combobox-html'],
                },
                'komponenter/skjema/date-field',
                'komponenter/divider',
                'komponenter/dropdown-menu',
                'komponenter/primitives/grid',
                {
                    type: 'category',
                    label: 'Icon',
                    link: { type: 'doc', id: 'komponenter/icon' },
                    items: ['komponenter/icon-analyse'],
                },
                'komponenter/interactive-icon',
                'komponenter/skjema/label',
                {
                    type: 'category',
                    label: 'ListCard',
                    link: { type: 'doc', id: 'komponenter/list-card' },
                    items: ['komponenter/row'],
                },
                'komponenter/message',
                'komponenter/modal',
                'komponenter/pagination',
                'komponenter/skjema/phone-number-field',
                'komponenter/popover',
                'komponenter/progress-bar',
                {
                    type: 'category',
                    label: 'RadioGroup',
                    link: { type: 'doc', id: 'komponenter/skjema/radio-group' },
                    items: ['komponenter/skjema/radio-group-designvalg'],
                },
                'komponenter/read-more',
                'komponenter/skjema/select',
                'komponenter/spinner',
                'komponenter/primitives/stack',
                'komponenter/surface',
                'komponenter/table',
                'komponenter/tabs',
                'komponenter/tag',
                'komponenter/skjema/textarea',
                {
                    type: 'category',
                    label: 'TextField',
                    link: { type: 'doc', id: 'komponenter/skjema/textfield' },
                    items: ['komponenter/skjema/textfield-formatering'],
                },
                'komponenter/skjema/toggle-switch',
                'komponenter/skjema/tooltip',
                'komponenter/typografi',
                'komponenter/skjema/validation-message',
            ],
        },
        {
            type: 'category',
            label: 'Utility-klasser',
            collapsed: true,
            items: ['utility-klasser/oversikt', 'utility-klasser/native', 'utility-klasser/hitbox'],
        },
        {
            type: 'category',
            label: 'Verktøy',
            collapsed: true,
            items: ['verktoy/indeks-locale'],
        },
        {
            type: 'category',
            label: 'Om Indeks',
            collapsed: true,
            items: [
                'ordbok',
                { type: 'doc', id: 'adr/retningslinjer', label: 'Teamkonvensjoner' },
                {
                    type: 'category',
                    label: 'Arkitekturbeslutninger (ADR)',
                    link: { type: 'doc', id: 'adr/oversikt' },
                    collapsed: true,
                    items: [
                        'adr/ADR-DS-001-monorepo-og-byggverktoy',
                        'adr/ADR-DS-002-versjonering-og-publisering',
                        'adr/ADR-DS-003-ci-cd',
                        'adr/ADR-DS-004-web-components',
                        'adr/ADR-DS-005-react-bibliotek',
                        'adr/ADR-DS-006-tokens-og-farger',
                        'adr/ADR-DS-007-fargesystem',
                        'adr/ADR-DS-008-spacing-system',
                        'adr/ADR-DS-009-css-only-styling',
                        'adr/ADR-DS-010-komponentutvikling-og-testing',
                        'adr/ADR-DS-011-dokumentasjon',
                        'adr/ADR-DS-012-tilgjengelighetskrav',
                        'adr/ADR-DS-013-mobil-forst-og-breakpoints',
                        'adr/ADR-DS-014-sprak-i-komponentene',
                    ],
                },
            ],
        },
    ],
};

export default sidebars;
