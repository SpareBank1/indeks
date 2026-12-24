import type * as Preset from '@docusaurus/preset-classic';
import type { Config } from '@docusaurus/types';
import { mkdirSync, readFileSync, writeFileSync } from 'fs';
import path from 'path';
import { themes as prismThemes } from 'prism-react-renderer';
import mildInfima from './plugins/mild-infima';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

// Versjonen CI har verifisert er ute går foran den i treet. Bygger vi fra release-taggen
// er de like, men ved en hastefiks bygget fra main ville package.json vist en uutgitt
// versjon — og snippetene her peker på CDN-URL-er som da ikke finnes ennå.
const readVersion = (pkg: string): string =>
    process.env[`INDEKS_${pkg.replace('indeks-', '').toUpperCase()}_VERSJON`] ??
    JSON.parse(readFileSync(path.resolve(__dirname, `../${pkg}/package.json`), 'utf-8')).version;

// Changelogene kopieres inn som docs-sider, så de havner i llms-full.txt. `format: md` fordi
// changeset-tekst kan inneholde < og { som MDX ikke tåler. Filene er gitignorert.
const endringsloggPakker = [
    'indeks-css',
    'indeks-react',
    'indeks-web',
    'indeks-tokens',
    'indeks-utils',
    'indeks-locale',
];
const endringsloggMappe = path.resolve(__dirname, 'docs/endringslogg');
mkdirSync(endringsloggMappe, { recursive: true });
for (const pkg of endringsloggPakker) {
    const changelog = readFileSync(path.resolve(__dirname, `../${pkg}/CHANGELOG.md`), 'utf-8');
    const frontMatter = `---\ntitle: '@sb1/${pkg}'\nsidebar_label: ${pkg}\nmdx:\n    format: md\ncustom_edit_url: null\n---\n`;
    writeFileSync(path.join(endringsloggMappe, `${pkg}.md`), frontMatter + changelog.replace(/^# .*\n/, ''));
}

// Docusaurus kjører clean-css level 2 etter cssnano, og den flytter `all: unset` forbi
// deklarasjonene etter i samme regel. Da mister skjemafeltene bakgrunn og farge. Uten
// clean-css minifiserer bare cssnano, som beholder rekkefølgen.
process.env.USE_SIMPLE_CSS_MINIFIER = 'true';

const config: Config = {
    title: 'Indeks Designsystem',
    tagline:
        'Felles retningslinjer og komponenter som hjelper oss med å lage helhetlige, brukervennlige, inkluderende løsninger for kundene våre',
    favicon: 'img/favicon.ico',
    // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
    future: {
        v4: {
            useCssCascadeLayers: false,
        },
    },

    // Set the production url of your site here
    url: 'https://design.sparebank1.no',
    // Set the /<baseUrl>/ pathname under which your site is served
    // For GitHub pages deployment, it is often '/<projectName>/'
    baseUrl: '/',

    // GitHub pages deployment config.
    // If you aren't using GitHub pages, you don't need these.
    organizationName: 'SpareBank1', // Usually your GitHub org/user name.
    projectName: 'indeks', // Usually your repo name.

    onBrokenLinks: 'throw',
    onBrokenMarkdownLinks: 'warn',

    // Even if you don't use internationalization, you can use this field to set
    // useful metadata like html lang. For example, if your site is Chinese, you
    // may want to replace "en" with "zh-Hans".
    i18n: {
        defaultLocale: 'no',
        locales: ['no'],
    },

    headTags: [
        {
            // Koble til CDN tidlig — ikon-SVG-er (/icons/*.svg) og fonter hentes derfra ved runtime.
            tagName: 'link',
            attributes: {
                rel: 'preconnect',
                href: 'https://cdn.sparebank1.no',
                crossorigin: 'anonymous',
            },
        },
        {
            tagName: 'link',
            attributes: {
                rel: 'alternate',
                type: 'text/plain',
                href: '/llms.txt',
                title: 'LLM-vennlig indeks (llms.txt)',
            },
        },
        {
            tagName: 'link',
            attributes: {
                rel: 'alternate',
                type: 'text/plain',
                href: '/llms-full.txt',
                title: 'LLM-vennlig fullversjon (llms-full.txt)',
            },
        },
    ],

    customFields: {
        cssVersion: readVersion('indeks-css'),
        reactVersion: readVersion('indeks-react'),
        webVersion: readVersion('indeks-web'),
        tokensVersion: readVersion('indeks-tokens'),
        utilsVersion: readVersion('indeks-utils'),
    },

    themes: ['@docusaurus/theme-live-codeblock'],

    presets: [
        [
            'classic',
            {
                docs: {
                    sidebarPath: './sidebars.ts',
                    // Please change this to your repo.
                    // Remove this to remove the "edit this page" links.
                    editUrl: 'https://github.com/SpareBank1/indeks/tree/main/indeks-docs/',
                },
                theme: {
                    customCss: './src/css/custom.css',
                },
            } satisfies Preset.Options,
        ],
    ],

    themeConfig: {
        // Lukking huskes per id. Ny id viser banneret på nytt for alle.
        announcementBar: {
            id: 'beta',
            content:
                '<strong>Beta:</strong> Indeks kan tas i bruk, men API-er kan fortsatt endre seg. Spørsmål og tilbakemeldinger i <a href="https://slack.com/channels/ext-designsystem">#ext-designsystem</a>.',
            isCloseable: true,
        },
        tableOfContents: {
            maxHeadingLevel: 3,
        },
        // Replace with your project's social card
        image: 'img/docusaurus-social-card.jpg',
        navbar: {
            title: 'Indeks',
            logo: {
                alt: 'SpareBank 1',
                src: 'img/logo.svg',
                srcDark: 'img/logo-dark.svg',
            },
            items: [
                {
                    type: 'docSidebar',
                    sidebarId: 'designSidebar',
                    position: 'left',
                    label: 'Dokumentasjon',
                },
                {
                    type: 'custom-search',
                    position: 'right',
                },
                {
                    href: 'https://github.com/SpareBank1/indeks',
                    label: 'GitHub',
                    position: 'right',
                },
                {
                    type: 'custom-preferences',
                    position: 'right',
                },
            ],
        },
        footer: {
            style: 'dark',
            links: [
                {
                    title: 'Fellesskap',
                    items: [
                        {
                            label: 'GitHub Issues',
                            href: 'https://github.com/SpareBank1/indeks/issues',
                        },
                        {
                            label: 'Slack (#ext-designsystem)',
                            href: 'https://slack.com/channels/ext-designsystem',
                        },
                        {
                            label: 'E-post',
                            href: 'mailto:designsystem@sparebank1.no',
                        },
                    ],
                },
                {
                    title: 'Mer',
                    items: [
                        {
                            label: 'GitHub',
                            href: 'https://github.com/SpareBank1/indeks',
                        },
                    ],
                },
            ],
            copyright: `Copyright © ${new Date().getFullYear()} SpareBank 1. Bygget med Docusaurus.`,
        },
        prism: {
            theme: prismThemes.github,
            darkTheme: prismThemes.dracula,
        },
    } satisfies Preset.ThemeConfig,

    plugins: [
        mildInfima,
        [
            '@signalwire/docusaurus-plugin-llms-txt',
            {
                siteTitle: 'Indeks Designsystem',
                siteDescription:
                    'Felles retningslinjer og komponenter for SpareBank 1. Inneholder tokens, utility-klasser, React- og web components samt mønstre og maler.',
                depth: 2,
                content: {
                    enableMarkdownFiles: true,
                    enableLlmsFullTxt: true,
                    includeDocs: true,
                    includeBlog: false,
                    includePages: false,
                    remarkGfm: true,
                },
            },
        ],
        function webpackConfig() {
            return {
                name: 'custom-webpack-config',
                configureWebpack() {
                    return {
                        resolve: {
                            alias: {
                                '@sb1/indeks-css': path.resolve(__dirname, '../indeks-css/index.css'),
                                '@sb1/indeks-utils': path.resolve(__dirname, '../indeks-utils/index.css'),
                                '@sb1/indeks-react': path.resolve(__dirname, '../indeks-react/lib/main.ts'),
                                '@sb1/indeks-web': path.resolve(__dirname, '../indeks-web/index.ts'),
                            },
                            extensionAlias: {
                                '.js': ['.ts', '.js'],
                            },
                        },
                    };
                },
            };
        },
    ],
};

export default config;
