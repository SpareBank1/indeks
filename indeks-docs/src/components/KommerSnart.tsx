import Link from '@docusaurus/Link';
import Head from '@docusaurus/Head';
import { Button, Heading, Text } from '@sb1/indeks-react';
import Layout from '@theme/Layout';
import type { ReactNode } from 'react';

interface KommerSnartProps {
    tittel: string;
    children: ReactNode;
}

export default function KommerSnart({ tittel, children }: KommerSnartProps): ReactNode {
    return (
        <Layout title={tittel} wrapperClassName="ix-body">
            <Head>
                <meta name="robots" content="noindex" />
            </Head>
            <main className="container padding-vert--xl">
                <Heading as="h1" size="xl">
                    {tittel} kommer snart
                </Heading>
                <Text className="margin-vert--md">{children}</Text>
                <Button as={Link} variant="primary" to="/docs/komponenter">
                    Se komponentene
                </Button>
            </main>
        </Layout>
    );
}
