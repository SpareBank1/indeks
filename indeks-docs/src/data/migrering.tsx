import Link from '@docusaurus/Link';
import type { ReactNode } from 'react';

// FFE-komponentene og hva de blir i Indeks. Status for planlagte komponenter står i
// komponenter.tsx, så den bare oppdateres ett sted.

export const områder = [
    'Knapper',
    'Skjema',
    'Innhold og layout',
    'Meldinger',
    'Navigasjon',
    'Data',
    'Typografi',
    'Ikoner og annet',
] as const;

export type Område = (typeof områder)[number];

/**
 * Navnet på en komponent i komponenter.tsx (også React-navn som `HStack`), eller et navn uten
 * side, som `Field`. `href` overstyrer lenken, for eksempel til en underside, og `tittel` er
 * sidetittelen den har (Radio chip). Søket viser tittelen.
 */
export type KomponentRef = string | { navn: string; href: string; tittel?: string };

export type Til =
    | { type: 'komponent'; komponenter: KomponentRef[]; skille?: 'og' | 'eller' }
    | {
          type: 'erstattesAv';
          komponenter: KomponentRef[];
          skille?: 'og' | 'eller';
          /** Står rett etter komponentene, så start med mellomrom. */
          merknad?: ReactNode;
      }
    | { type: 'planlagt'; komponent: string }
    /** `bruk` vises ikke, men gjør at søk på FFE-navnet finner det du bør bruke i stedet. */
    | { type: 'fasesUt'; bruk?: string[] };

export interface MigreringsRad {
    område: Område;
    ffe: { navn: string; url: string }[];
    /** Står etter FFE-navnene, som «med deler». */
    ffeTillegg?: string;
    /** Mellom FFE-navnene i stedet for komma, som `–` i «Heading1–Heading6». */
    ffeSkille?: string;
    til: Til;
    hvaEndres?: ReactNode;
}

export const migrering: MigreringsRad[] = [
    {
        område: 'Knapper',
        ffe: [
            {
                navn: 'PrimaryButton',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-buttons-primarybutton--docs',
            },
            {
                navn: 'SecondaryButton',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-buttons-secondarybutton--docs',
            },
            {
                navn: 'TertiaryButton',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-buttons-tertiarybutton--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['Button'] },
        hvaEndres: (
            <>
                Én komponent med <code>variant="primary"</code>, <code>"secondary"</code> eller <code>"tertiary"</code>.{' '}
                <code>isLoading</code> blir <code>loading</code>. <code>isDisabled</code> blir <code>disabled</code>.{' '}
                <code>leftIcon</code> og <code>rightIcon</code> finnes ikke: legg <code>Icon</code> i children.
            </>
        ),
    },
    {
        område: 'Knapper',
        ffe: [
            {
                navn: 'ActionButton',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-buttons-actionbutton--docs',
            },
        ],
        til: { type: 'fasesUt', bruk: ['Button'] },
        hvaEndres: (
            <>
                Bruk <code>Button</code>.
            </>
        ),
    },
    {
        område: 'Knapper',
        ffe: [
            {
                navn: 'BackButton',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-buttons-backbutton--docs',
            },
        ],
        til: { type: 'erstattesAv', komponenter: ['Button', 'Icon'] },
        hvaEndres: (
            <>
                Bruk <code>variant="tertiary"</code> med <code>Icon</code> i children.
            </>
        ),
    },
    {
        område: 'Knapper',
        ffe: [
            {
                navn: 'TaskButton',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-buttons-taskbutton--docs',
            },
        ],
        til: { type: 'erstattesAv', komponenter: ['Button', 'Icon'] },
        hvaEndres: (
            <>
                Bruk <code>variant="tertiary"</code> med <code>Icon</code> foran teksten.
            </>
        ),
    },
    {
        område: 'Knapper',
        ffe: [
            {
                navn: 'ShortcutButton',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-buttons-shortcutbutton--docs',
            },
        ],
        til: { type: 'erstattesAv', komponenter: ['Button', 'Icon'] },
        hvaEndres: (
            <>
                Bruk <code>variant="tertiary"</code> med <code>Icon</code> etter teksten. Animasjonen av ikonet finnes
                ikke ennå (<Link to="https://github.com/SpareBank1/indeks/issues/397">#397</Link>).
            </>
        ),
    },
    {
        område: 'Knapper',
        ffe: [
            {
                navn: 'ExpandButton',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-buttons-expandbutton--docs',
            },
            {
                navn: 'InlineExpandButton',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-buttons-inlineexpandbutton--docs',
            },
        ],
        til: { type: 'erstattesAv', komponenter: ['ReadMore', 'Accordion'], skille: 'eller' },
        hvaEndres: <>For innhold som vises og skjules.</>,
    },
    {
        område: 'Knapper',
        ffe: [
            {
                navn: 'ButtonGroup',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-buttons-buttongroup--docs',
            },
        ],
        til: { type: 'erstattesAv', komponenter: ['HStack'] },
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'Input',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-form-input--docs',
            },
            {
                navn: 'TextField',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-form-textfield--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['TextField'] },
        hvaEndres: (
            <>
                Ledetekst, beskrivelse, feilmelding og tooltip er props. <code>inline</code> og{' '}
                <code>textRightAlign</code> finnes ikke. Se også{' '}
                <Link to="/docs/komponenter/skjema/textfield-formatering">formatering</Link>.
            </>
        ),
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'InputGroup',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-form-inputgroup--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['Field'] },
        hvaEndres: (
            <>
                Trengs bare rundt egne felt. <code>inputId</code> er påkrevd.
            </>
        ),
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'Label',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-form-label--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['Label'] },
        hvaEndres: (
            <>
                Bruk heller <code>label</code> på feltet.
            </>
        ),
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'ErrorFieldMessage',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-form-errorfieldmessage--docs',
            },
            {
                navn: 'SuccessFieldMessage',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-form-successfieldmessage--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['ValidationMessage'] },
        hvaEndres: (
            <>
                <code>status="danger"</code> eller <code>"success"</code>. På et felt bruker du{' '}
                <code>errorMessage</code>.
            </>
        ),
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'InfoFieldMessage',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-form-infofieldmessage--docs',
            },
        ],
        til: { type: 'erstattesAv', komponenter: ['description'] },
        hvaEndres: <>Propen finnes på alle skjemafelt.</>,
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'TextArea',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-form-textarea--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['TextArea'] },
        hvaEndres: (
            <>
                Samme mønster som <code>TextField</code>.
            </>
        ),
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'Checkbox',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-form-checkbox--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['Checkbox'] },
        hvaEndres: (
            <>
                Ledeteksten er <code>label</code>, ikke children. <code>hiddenLabel</code>, <code>inline</code> og{' '}
                <code>noMargins</code> finnes ikke.
            </>
        ),
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'RadioButton',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-form-radiobutton--docs',
            },
            {
                navn: 'RadioButtonInputGroup',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-form-radiobuttoninputgroup--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['RadioGroup', 'RadioButton'] },
        hvaEndres: (
            <>
                Gruppen eier <code>legend</code>, <code>value</code>, <code>onChange</code> og <code>errorMessage</code>
                . Valgene gis som <code>options</code> eller children.
            </>
        ),
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'RadioBlock',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-form-radioblock--docs',
            },
        ],
        til: { type: 'planlagt', komponent: 'RadioBlock' },
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'RadioSwitch',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-form-radioswitch--docs',
            },
        ],
        til: {
            type: 'erstattesAv',
            komponenter: [{ navn: 'RadioGroup', href: '/docs/komponenter/chip/radio', tittel: 'Radio chip' }],
            merknad: (
                <>
                    {' '}
                    med <code>variant="chip"</code>
                </>
            ),
        },
        hvaEndres: <>Sett sammen to eller flere valg selv.</>,
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'ToggleSwitch',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-form-toggleswitch--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['ToggleSwitch'] },
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'Dropdown',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-dropdown-dropdown--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['Select'] },
        hvaEndres: (
            <>
                Valgene gis som <code>options</code>, flate eller i grupper.
            </>
        ),
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'SearchableDropdown',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-searchable-dropdown-searchabledropdown--docs',
            },
            {
                navn: 'SearchableDropdownMultiSelect',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-searchable-dropdown-searchabledropdownmultiselect--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['Combobox'] },
        hvaEndres: (
            <>
                <code>multiple</code> for flervalg, og da er verdien <code>string[]</code>. <code>noHitsText</code> er
                påkrevd.
            </>
        ),
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'DateInput',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-datepicker-datepicker--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['DateField'] },
        hvaEndres: (
            <>
                Verdien er en ISO-dato som streng. <code>openLabel</code> er påkrevd.
            </>
        ),
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'Datepicker',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-datepicker-datepicker--docs',
            },
            {
                navn: 'Calendar',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-datepicker-calendar--docs',
            },
        ],
        til: { type: 'planlagt', komponent: 'Datepicker' },
        hvaEndres: (
            <>
                Til da: <code>DateField</code> bruker nettleserens egen datovelger.
            </>
        ),
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'PhoneNumber',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-form-phonenumber--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['PhoneNumberField'] },
        hvaEndres: <>Landkode og nummer er to felt med hver sin ledetekst.</>,
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'Tooltip',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-form-tooltip--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['Tooltip'] },
        hvaEndres: (
            <>
                Ikke en React-komponent. På skjemafelt bruker du <code>tooltip</code>. På andre elementer setter du{' '}
                <code>data-tooltip</code>. Bare ren tekst: bruk{' '}
                <Link to="/docs/komponenter/popover">
                    <code>Popover</code>
                </Link>{' '}
                for rikere innhold.
            </>
        ),
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'FileUpload',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-file-upload-fileupload--docs',
            },
        ],
        til: { type: 'planlagt', komponent: 'FileUpload' },
    },
    {
        område: 'Skjema',
        ffe: [
            {
                navn: 'AccountSelector',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-account-selector-accountselector--docs',
            },
            {
                navn: 'AccountSelectorMulti',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-account-selector-accountselectormulti--docs',
            },
        ],
        til: { type: 'planlagt', komponent: 'AccountSelector' },
    },
    {
        område: 'Innhold og layout',
        ffe: [
            {
                navn: 'TextCard',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-cards-textcard--docs',
            },
            {
                navn: 'IconCard',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-cards-iconcard--docs',
            },
            {
                navn: 'IllustrationCard',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-cards-illustrationcard--docs',
            },
            {
                navn: 'ImageCard',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-cards-imagecard--docs',
            },
            {
                navn: 'StippledCard',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-cards-stippledcard--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['Card'] },
        hvaEndres: (
            <>
                Hele kortet er en lenke: <code>href</code> og <code>title</code> er påkrevd. <code>variant</code> velger
                utforming, og <code>appearance="dashed"</code> erstatter <code>StippledCard</code>.
            </>
        ),
    },
    {
        område: 'Innhold og layout',
        ffe: [
            {
                navn: 'CardBase',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-cards-cardbase--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['Surface'] },
        hvaEndres: (
            <>
                Bruk <code>Surface</code> når du lager et eget kort.
            </>
        ),
    },
    {
        område: 'Innhold og layout',
        ffe: [
            {
                navn: 'GroupCard',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-cards-groupcard--docs',
            },
        ],
        ffeTillegg: 'med deler',
        til: { type: 'erstattesAv', komponenter: ['ListCard'] },
    },
    {
        område: 'Innhold og layout',
        ffe: [
            {
                navn: 'Accordion',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-accordion--docs',
            },
            {
                navn: 'AccordionItem',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-accordion--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['Accordion'] },
        hvaEndres: (
            <>
                Delene er <code>Accordion.Item</code>, <code>.Header</code> og <code>.Content</code>.{' '}
                <code>defaultOpen</code> erstatter <code>isOpen</code>.
            </>
        ),
    },
    {
        område: 'Innhold og layout',
        ffe: [
            {
                navn: 'Collapse',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-collapse-collapse--docs',
            },
        ],
        til: { type: 'erstattesAv', komponenter: ['ReadMore', 'Accordion'], skille: 'eller' },
    },
    {
        område: 'Innhold og layout',
        ffe: [
            {
                navn: 'Modal',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-modals-modal--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['Modal'] },
        hvaEndres: (
            <>
                Styres med <code>open</code> og <code>onOpenChange</code>, ikke med <code>open()</code> og{' '}
                <code>close()</code> på en ref. <code>Modal.Title</code> kobler <code>aria-labelledby</code> for deg.
            </>
        ),
    },
    {
        område: 'Innhold og layout',
        ffe: [
            {
                navn: 'ModalBlock',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-modals-modal--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['Modal.Body'] },
        hvaEndres: (
            <>
                Bruk delene <code>Modal.Header</code>, <code>.Body</code> og <code>.Footer</code>.
            </>
        ),
    },
    {
        område: 'Innhold og layout',
        ffe: [
            { navn: 'Grid', url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-grid--docs' },
            {
                navn: 'GridRow',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-grid-gridrow--docs',
            },
            {
                navn: 'GridCol',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-grid-gridcol--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['Grid', 'HStack', 'VStack'] },
        hvaEndres: (
            <>
                CSS grid med <code>cols</code>, ikke rader og kolonner som komponenter.
            </>
        ),
    },
    {
        område: 'Innhold og layout',
        ffe: [
            {
                navn: 'BulletList',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-lists-bulletlist--docs',
            },
            {
                navn: 'CheckList',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-lists-checklist--docs',
            },
            {
                navn: 'NumberedList',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-lists-numberedlist--docs',
            },
            {
                navn: 'StylizedNumberedList',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-lists--docs',
            },
        ],
        til: { type: 'planlagt', komponent: 'List' },
        hvaEndres: (
            <>
                Lister kommer som én samlet komponent. Til da: bruk <code>&lt;ul&gt;</code> og <code>&lt;ol&gt;</code>.
            </>
        ),
    },
    {
        område: 'Innhold og layout',
        ffe: [
            {
                navn: 'DescriptionList',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-lists-descriptionlist--docs',
            },
        ],
        til: { type: 'planlagt', komponent: 'DescriptionList' },
        hvaEndres: <>Kommer som egen komponent.</>,
    },
    {
        område: 'Innhold og layout',
        ffe: [
            {
                navn: 'DetailListCard',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-lists-detaillistcard--docs',
            },
        ],
        til: { type: 'planlagt', komponent: 'List' },
        hvaEndres: <>Kommer i den samlede listekomponenten.</>,
    },
    {
        område: 'Innhold og layout',
        ffe: [
            {
                navn: 'DividerLine',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-core-dividerline--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['Divider'] },
    },
    {
        område: 'Innhold og layout',
        ffe: [
            {
                navn: 'Wave',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-shapes-wave--docs',
            },
        ],
        til: { type: 'fasesUt' },
    },
    {
        område: 'Meldinger',
        ffe: [
            {
                navn: 'InfoMessage',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-messages-messagebox--docs',
            },
            {
                navn: 'SuccessMessage',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-messages-messagebox--docs',
            },
            {
                navn: 'ErrorMessage',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-messages-messagebox--docs',
            },
            {
                navn: 'ContextInfoMessage',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-messages-contextmessage--docs',
            },
        ],
        ffeTillegg: 'og de andre kontekstmeldingene',
        til: { type: 'komponent', komponenter: ['Message'] },
        hvaEndres: (
            <>
                Én komponent med <code>status="info"</code>, <code>"success"</code>, <code>"warning"</code> eller{' '}
                <code>"danger"</code>. <code>header</code> blir <code>title</code>. Lukkeknappen vises når du setter{' '}
                <code>closeLabel</code>. Legg meldingene i en <code>MessageRegion</code>, så skjermlesere leser dem opp.
            </>
        ),
    },
    {
        område: 'Meldinger',
        ffe: [
            {
                navn: 'TipsMessage',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-messages-messagebox--docs',
            },
            {
                navn: 'ContextTipsMessage',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-messages-contextmessage--docs',
            },
        ],
        til: { type: 'fasesUt', bruk: ['Message'] },
        hvaEndres: (
            <>
                Bruk <code>Message</code> med en annen <code>status</code>.
            </>
        ),
    },
    {
        område: 'Meldinger',
        ffe: [
            {
                navn: 'SystemInfoMessage',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-messages-systemmessage--docs',
            },
        ],
        ffeTillegg: 'og de andre systemmeldingene',
        til: { type: 'komponent', komponenter: ['Message'] },
        hvaEndres: (
            <>
                Bruk <code>fullWidth</code> og <code>closeLabel</code>. <code>news</code> finnes ikke, så bruk{' '}
                <code>status="info"</code>.
            </>
        ),
    },
    {
        område: 'Meldinger',
        ffe: [
            {
                navn: 'Feedback',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-feedback-feedback--docs',
            },
        ],
        til: { type: 'planlagt', komponent: 'Feedback' },
    },
    {
        område: 'Navigasjon',
        ffe: [
            { navn: 'TabGroup', url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-tabs--docs' },
            { navn: 'Tab', url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-tabs--docs' },
        ],
        til: { type: 'erstattesAv', komponenter: ['ToggleGroup'] },
        hvaEndres: (
            <>
                <Link to="/docs/komponenter/tabs">
                    <code>Tabs</code>
                </Link>{' '}
                i Indeks er klassiske faner, der hver fane viser sitt eget panel. Bruk den når innholdet under skal
                byttes. Delene er <code>Tabs.List</code>, <code>.Tab</code> og <code>.Panel</code>, og{' '}
                <code>onChange</code> gir verdien som streng.
            </>
        ),
    },
    {
        område: 'Navigasjon',
        ffe: [
            {
                navn: 'Pagination',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-pagination-pagination--docs',
            },
            {
                navn: 'usePagination',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-pagination-pagination--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['Pagination'] },
        hvaEndres: (
            <>
                Styres med <code>page</code>, <code>count</code> og <code>onPageChange</code>. Tekstene er påkrevde
                props. Valg av antall rader per side finnes ikke.
            </>
        ),
    },
    {
        område: 'Navigasjon',
        ffe: [
            {
                navn: 'LinkText',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-core-linktext--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['LinkText'] },
    },
    {
        område: 'Navigasjon',
        ffe: [
            {
                navn: 'LinkIcon',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-core-linkicon--docs',
            },
        ],
        til: { type: 'erstattesAv', komponenter: ['LinkText', 'InteractiveIcon'], skille: 'eller' },
        hvaEndres: (
            <>
                Legg <code>Icon</code> i children på <code>LinkText</code>, eller bruk <code>InteractiveIcon</code> når
                lenken bare er et ikon.
            </>
        ),
    },
    {
        område: 'Navigasjon',
        ffe: [
            {
                navn: 'ffe-header',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-header-header--docs',
            },
        ],
        til: { type: 'fasesUt' },
    },
    {
        område: 'Data',
        ffe: [
            {
                navn: 'Table',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-table-table--docs',
            },
        ],
        ffeTillegg: 'med deler',
        til: { type: 'komponent', komponenter: ['Table'] },
    },
    {
        område: 'Data',
        ffe: [
            {
                navn: 'Progressbar',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-progressbar-progressbar--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['ProgressBar'] },
        hvaEndres: (
            <>
                Stor B i navnet. <code>state</code> er <code>"active"</code>, <code>"success"</code> eller{' '}
                <code>"error"</code>, og ledetekst gis med <code>label</code>.
            </>
        ),
    },
    {
        område: 'Data',
        ffe: [
            {
                navn: 'ChartDonut',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-chart-donut-chartdonut--docs',
            },
        ],
        til: { type: 'fasesUt' },
        hvaEndres: <>Visualisering av data kan bli utforsket senere, kanskje som egne pakker.</>,
    },
    {
        område: 'Data',
        ffe: [
            {
                navn: 'ffe-formatters',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/utils-formatters--docs',
            },
        ],
        til: { type: 'erstattesAv', komponenter: ['TextField'] },
        hvaEndres: (
            <>
                Formateringen er bygget inn i feltet med <code>format</code>. Se{' '}
                <Link to="/docs/komponenter/skjema/textfield-formatering">formatering i TextField</Link>. Noen formatere
                fra FFE finnes ikke ennå. Vi tar dem inn når noen trenger dem, så{' '}
                <Link to="/docs/kom-i-gang/kontakt">si fra</Link> hvis du mangler en.
            </>
        ),
    },
    {
        område: 'Typografi',
        ffe: [
            {
                navn: 'Heading1',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-core-heading1--docs',
            },
            {
                navn: 'Heading6',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-core-heading6--docs',
            },
        ],
        ffeSkille: '–',
        til: { type: 'komponent', komponenter: ['Heading'] },
        hvaEndres: (
            <>
                <code>as="h1"</code> til <code>"h6"</code> er påkrevd. <code>lookLike</code> blir <code>size</code>.
                Avstand er av som standard: slå den på med <code>addRecommendedSpacing</code>.
            </>
        ),
    },
    {
        område: 'Typografi',
        ffe: [
            {
                navn: 'BodyText',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-core-bodytext--docs',
            },
            {
                navn: 'Paragraph',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-core-paragraph--docs',
            },
            {
                navn: 'SmallText',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-core-smalltext--docs',
            },
            {
                navn: 'MicroText',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-core-microtext--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['Text'] },
        hvaEndres: (
            <>
                Én komponent med <code>size</code>. Standard element er <code>p</code>.
            </>
        ),
    },
    {
        område: 'Typografi',
        ffe: [
            {
                navn: 'StrongText',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-core-strongtext--docs',
            },
            {
                navn: 'EmphasizedText',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-core-emphasizedtext--docs',
            },
            {
                navn: 'PreformattedText',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-core-preformattedtext--docs',
            },
        ],
        til: { type: 'erstattesAv', komponenter: ['<strong>', '<em>', '<pre>'] },
        hvaEndres: (
            <>
                Skal hele teksten utheves, bruk <code>Text as="strong"</code> eller <code>as="em"</code>. Se{' '}
                <Link to="/docs/komponenter/typografi">typografi</Link>.
            </>
        ),
    },
    {
        område: 'Ikoner og annet',
        ffe: [
            { navn: 'Icon', url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-icons-icon--docs' },
            {
                navn: 'Symbol',
                url: 'https://github.com/SpareBank1/designsystem/tree/develop/packages/ffe-symbols-react',
            },
        ],
        til: { type: 'komponent', komponenter: ['Icon'] },
        hvaEndres: (
            <>
                Ikonet velges med <code>name</code>, ikke <code>fileUrl</code> eller <code>icon</code>.{' '}
                <code>fill</code> og <code>weight</code> finnes ikke.
            </>
        ),
    },
    {
        område: 'Ikoner og annet',
        ffe: [
            {
                navn: 'Spinner',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-spinner-spinner--docs',
            },
        ],
        til: { type: 'komponent', komponenter: ['Spinner'] },
        hvaEndres: (
            <>
                <code>large</code> blir <code>size="lg"</code>, og <code>loadingText</code> blir <code>label</code>.{' '}
                <code>immediate</code> og <code>locale</code> finnes ikke.
            </>
        ),
    },
    {
        område: 'Ikoner og annet',
        ffe: [{ navn: 'Tag', url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-tags-tag--docs' }],
        til: { type: 'komponent', komponenter: ['Tag'] },
        hvaEndres: (
            <>
                <code>variant="critical"</code> blir <code>"danger"</code>. <code>tip</code> finnes ikke.
            </>
        ),
    },
    {
        område: 'Ikoner og annet',
        ffe: [{ navn: 'Chip', url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-chips--docs' }],
        til: { type: 'komponent', komponenter: ['Chip'] },
        hvaEndres: (
            <>
                <code>size</code> er <code>"sm"</code> eller <code>"md"</code>. <code>leftIcon</code> og{' '}
                <code>rightIcon</code> finnes ikke.
            </>
        ),
    },
    {
        område: 'Ikoner og annet',
        ffe: [
            {
                navn: 'ChipRemovable',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-chips--docs',
            },
        ],
        til: {
            type: 'komponent',
            komponenter: [
                { navn: 'RemovableChip', href: '/docs/komponenter/chip/removable', tittel: 'Removable chip' },
            ],
        },
        hvaEndres: (
            <>
                Fjern-teksten er innebygd. Send <code>removeLabel</code> bare for å overstyre den.
            </>
        ),
    },
    {
        område: 'Ikoner og annet',
        ffe: [
            {
                navn: 'ChipSelectable',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-chips--docs',
            },
        ],
        til: {
            type: 'komponent',
            komponenter: [
                { navn: 'CheckboxGroup', href: '/docs/komponenter/chip/checkbox', tittel: 'Checkbox chip' },
                { navn: 'RadioGroup', href: '/docs/komponenter/chip/radio', tittel: 'Radio chip' },
            ],
            skille: 'eller',
        },
        hvaEndres: (
            <>
                Bruk <code>variant="chip"</code> på gruppen.
            </>
        ),
    },
    {
        område: 'Ikoner og annet',
        ffe: [
            {
                navn: 'Badge',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-badge-badge--docs',
            },
        ],
        til: { type: 'planlagt', komponent: 'Badge' },
    },
    {
        område: 'Ikoner og annet',
        ffe: [
            {
                navn: 'Skeleton',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-skeleton--docs',
            },
            {
                navn: 'SkeletonCircle',
                url: 'https://sparebank1.github.io/designsystem/?path=/docs/komponenter-skeleton--docs',
            },
        ],
        til: { type: 'planlagt', komponent: 'Skeleton' },
    },
];
