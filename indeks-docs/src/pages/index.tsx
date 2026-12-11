import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { Button, Card, Heading, Icon, Text } from '@sb1/indeks-react';
import Layout from '@theme/Layout';
import clsx from 'clsx';
import type { ReactNode } from 'react';

import { eksempelHref } from '../components/EksempelLink';
import {
    ButtonIllustrasjon,
    CardIllustrasjon,
    MessageIllustrasjon,
    TextFieldIllustrasjon,
} from '../components/komponent-illustrasjoner/illustrasjoner';
import styles from './index.module.css';

// Ikonene i kortene er ix-icon, som trenger web componenten. Den bruker HTMLElement,
// så den lastes bare i nettleseren.
if (ExecutionEnvironment.canUseDOM) {
    import('@sb1/indeks-web');
}

const innganger = [
    {
        href: '/docs/kom-i-gang/designer',
        tittel: 'Designer',
        tekst: 'Figma-biblioteket og merkevaren',
        ikon: 'design_services',
    },
    {
        href: '/docs/kom-i-gang/utvikler',
        tittel: 'Utvikler',
        tekst: 'Sett opp Indeks i prosjektet ditt',
        ikon: 'code',
    },
    {
        href: '/docs/komponenter',
        tittel: 'Komponenter',
        tekst: 'Alle komponentene, i HTML og React',
        ikon: 'widgets',
    },
    {
        href: '/docs/retningslinjer/farger',
        tittel: 'Farger',
        tekst: 'Semantiske farger for light og dark mode',
        ikon: 'palette',
    },
    {
        href: '/docs/grunnleggende/tokens/introduksjon',
        tittel: 'Design tokens',
        tekst: 'Verdiene som deles mellom Figma og kode',
        ikon: 'straighten',
    },
    {
        href: '/docs/monstre-og-maler/layout',
        tittel: 'Mønstre og maler',
        tekst: 'Layout, spacing og skjemavalidering',
        ikon: 'space_dashboard',
    },
];

const illustrasjoner = [ButtonIllustrasjon, TextFieldIllustrasjon, CardIllustrasjon, MessageIllustrasjon];

function Hero() {
    const { siteConfig } = useDocusaurusContext();
    // Lokalt kjører Storybook og eksempel-appen på egne dev-servere; i bygget nettsted som
    // underkataloger. eksempelHref() deler denne logikken med <EksempelLink> i docs.
    const isLocalhost = typeof window !== 'undefined' && window.location.hostname === 'localhost';
    const storybookHref = isLocalhost ? 'http://localhost:6006' : './storybook/';
    return (
        <section className={styles.hero}>
            <div className={clsx('container', styles.heroInnhold)}>
                <div className={styles.heroTekst}>
                    <Heading as="h1" size="2xl" className={styles.tittel}>
                        {siteConfig.title}
                    </Heading>
                    <Text size="lg" className={styles.tagline}>
                        {siteConfig.tagline}
                    </Text>
                    <div className={styles.knapper}>
                        <Button as={Link} size="lg" variant="primary" to="/docs/hjem">
                            Les dokumentasjonen
                        </Button>
                        <Button as="a" size="lg" variant="secondary" href={storybookHref}>
                            Storybook
                        </Button>
                        <Button as="a" size="lg" variant="secondary" href={eksempelHref('eksempelsider/oversikt')}>
                            Eksempel-app
                        </Button>
                    </div>
                </div>
                <div className={styles.kollasj} aria-hidden="true">
                    {illustrasjoner.map((Illustrasjon, i) => (
                        <div key={i} className={styles.flis}>
                            <Illustrasjon />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function Innganger() {
    return (
        <section className={clsx('container', styles.innganger)} aria-labelledby="finn-fram">
            <Heading as="h2" size="lg" id="finn-fram">
                Finn fram
            </Heading>
            <ul className={styles.kortliste}>
                {innganger.map((inngang) => (
                    <li key={inngang.href}>
                        <Card
                            linkAs={Link}
                            href={inngang.href}
                            title={inngang.tittel}
                            subtitle={inngang.tekst}
                            leadingType="icon-background"
                            leading={<Icon name={inngang.ikon} />}
                            className={styles.kort}
                        />
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default function Home(): ReactNode {
    const { siteConfig } = useDocusaurusContext();
    return (
        <Layout
            title={`${siteConfig.title} - SpareBank 1 sitt designsystem`}
            description="Felles retningslinjer og komponenter som hjelper oss med å lage helhetlige, brukervennlige, inkluderende løsninger for kundene våre"
            wrapperClassName="ix-body"
        >
            <main className={styles.side}>
                <Hero />
                <Innganger />
            </main>
        </Layout>
    );
}
