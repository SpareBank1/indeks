import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Table, type TableProps } from './Table';
import type { TableSort } from './TableContext';

const rows = [
    { id: 'strom', mottaker: 'Strømleverandør', belop: '1 245,00' },
    { id: 'mobil', mottaker: 'Mobiloperatør', belop: '399,00' },
    { id: 'borett', mottaker: 'Borettslaget', belop: '4 850,00' },
];

// Testene bytter variant og props fritt. Typen krever selectAllLabel med multi-select,
// og testene som bruker multi-select, sender den.
function Regninger(props: Partial<TableProps>) {
    return (
        <Table title="Regninger" {...(props as TableProps)}>
            <Table.Header>
                <Table.HeaderCell sortKey="mottaker">Mottaker</Table.HeaderCell>
                <Table.HeaderCell align="end">Beløp</Table.HeaderCell>
            </Table.Header>
            <Table.Body>
                {rows.map((r) => (
                    <Table.Row key={r.id} value={r.id} selectLabel={`Velg ${r.mottaker}`}>
                        <Table.Cell>{r.mottaker}</Table.Cell>
                        <Table.Cell>{r.belop}</Table.Cell>
                    </Table.Row>
                ))}
            </Table.Body>
        </Table>
    );
}

function host(container: HTMLElement): HTMLElement {
    return container.querySelector('ix-table')!;
}

describe('Table', () => {
    it('rendrer ix-table med kort, rulleområde og tabell', () => {
        const { container } = render(<Regninger className="egen" />);
        const el = host(container);
        expect(el.getAttribute('class')).toBe('ix-table egen');
        expect(el.querySelector('.ix-table__frame > .ix-table__scroll > table')).toBeTruthy();
    });

    it('gir tabellen navn fra tittelen, som er h3 som standard', () => {
        render(<Regninger />);
        expect(screen.getByRole('heading', { level: 3, name: 'Regninger' }).className).toBe('ix-table__heading');
        expect(screen.getByRole('table', { name: 'Regninger' })).toBeTruthy();
    });

    it('bruker titleAs, og aria-label når tittelen mangler', () => {
        const { rerender } = render(<Regninger titleAs="h2" />);
        expect(screen.getByRole('heading', { level: 2 })).toBeTruthy();
        rerender(<Regninger title={undefined} aria-label="Betalinger" />);
        expect(screen.queryByRole('heading')).toBeNull();
        expect(screen.getByRole('table', { name: 'Betalinger' })).toBeTruthy();
    });

    it('setter ikke aria-label på ix-table, bare på table', () => {
        const { container } = render(
            <Table aria-label="Betalinger">
                <Table.Body />
            </Table>
        );
        expect(host(container).hasAttribute('aria-label')).toBe(false);
        expect(container.querySelector('table')?.getAttribute('aria-label')).toBe('Betalinger');
    });

    it('setter data-sticky og data-density, og sender ref og native props til ix-table', () => {
        const ref = createRef<HTMLElement>();
        const { container } = render(
            <Table ref={ref} aria-label="T" sticky="first" density="compact" data-testid="t">
                <Table.Body />
            </Table>
        );
        const el = host(container);
        expect(el.getAttribute('data-sticky')).toBe('first');
        expect(el.getAttribute('data-density')).toBe('compact');
        expect(el.getAttribute('data-testid')).toBe('t');
        expect(ref.current).toBe(el);
    });

    it('rendrer kolonneoverskrifter med scope, og justering som web componenten arver nedover', () => {
        const { container } = render(<Regninger />);
        const headers = screen.getAllByRole('columnheader');
        expect(headers.every((th) => th.getAttribute('scope') === 'col')).toBe(true);
        expect(headers[1].getAttribute('data-align')).toBe('end');
        const cell = container.querySelector('tbody tr td:last-child')!;
        expect(cell.getAttribute('data-column-align')).toBe('end');
        expect(cell.hasAttribute('data-align')).toBe(false);
    });
    it('lar celler med egen align beholde den, også når den settes etter mount', () => {
        function T({ align }: { align?: 'start' | 'end' }) {
            return (
                <Table aria-label="T">
                    <Table.Header>
                        <Table.HeaderCell align="end">Beløp</Table.HeaderCell>
                    </Table.Header>
                    <Table.Body>
                        <Table.Row>
                            <Table.Cell align={align}>100</Table.Cell>
                        </Table.Row>
                    </Table.Body>
                </Table>
            );
        }
        const { container, rerender } = render(<T />);
        const cell = () => container.querySelector('tbody td')!;
        expect(cell().getAttribute('data-column-align')).toBe('end');
        rerender(<T align="start" />);
        expect(cell().getAttribute('data-align')).toBe('start');
        rerender(<T />);
        expect(cell().hasAttribute('data-align')).toBe(false);
        expect(cell().getAttribute('data-column-align')).toBe('end');
    });
    it('rendrer footer og paginering bare når de er gitt', () => {
        const { container, rerender } = render(<Regninger />);
        expect(container.querySelector('.ix-table__footer')).toBeNull();
        expect(container.querySelector('.ix-table__pagination')).toBeNull();
        rerender(<Regninger footer={<span>Sum</span>} pagination={<nav>Sider</nav>} />);
        expect(container.querySelector('.ix-table__footer')!.textContent).toBe('Sum');
        expect(container.querySelector('.ix-table__pagination')!.textContent).toBe('Sider');
    });

    it('legger beskrivelse og radoverskrift i cellen', () => {
        render(
            <Table aria-label="Kontoer">
                <Table.Body>
                    <Table.Row>
                        <Table.Cell rowHeader description="•••• 12345">
                            Brukskonto
                        </Table.Cell>
                    </Table.Row>
                </Table.Body>
            </Table>
        );
        const cell = screen.getByRole('rowheader');
        expect(cell.getAttribute('scope')).toBe('row');
        expect(cell.querySelector('.ix-table__description')!.textContent).toBe('•••• 12345');
    });
});

describe('Table sortering', () => {
    it('gjør bare kolonner med sortKey til knapper', () => {
        render(<Regninger />);
        const headers = screen.getAllByRole('columnheader');
        expect(within(headers[0]).getByRole('button', { name: 'Mottaker' }).className).toBe('ix-table__sort');
        expect(within(headers[1]).queryByRole('button')).toBeNull();
    });

    it('rapporterer neste sortering uten å flytte radene, ukontrollert', () => {
        const onSortChange = vi.fn();
        const { container } = render(<Regninger onSortChange={onSortChange} />);
        const button = screen.getByRole('button', { name: 'Mottaker' });

        fireEvent.click(button);
        expect(onSortChange).toHaveBeenLastCalledWith({ key: 'mottaker', direction: 'ascending' });
        expect(button.closest('th')!.getAttribute('aria-sort')).toBe('ascending');
        expect(container.querySelector('tbody tr')!.textContent).toContain('Strømleverandør');

        fireEvent.click(button);
        expect(onSortChange).toHaveBeenLastCalledWith({ key: 'mottaker', direction: 'descending' });
        fireEvent.click(button);
        expect(onSortChange).toHaveBeenLastCalledWith(null);
        expect(button.closest('th')!.hasAttribute('aria-sort')).toBe(false);
    });

    it('leser opp sorteringen etter at React har satt aria-sort', async () => {
        render(
            <Regninger
                sortLabels={{
                    ascending: 'Sortert etter {column}, stigende',
                    descending: 'Sortert etter {column}, synkende',
                    none: 'Sortering fjernet',
                }}
            />
        );
        fireEvent.click(screen.getByRole('button', { name: 'Mottaker' }));
        // Observeren ser aria-sort i neste runde, og meldingen skrives runden etter.
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 20));
        });
        expect(screen.getByRole('status').textContent).toBe('Sortert etter Mottaker, stigende');
    });

    it('speiler kontrollert sort som aria-sort og ikon', async () => {
        function Kontrollert() {
            const [sort, setSort] = useState<TableSort>({ key: 'mottaker', direction: 'descending' });
            return <Regninger sort={sort} onSortChange={setSort} />;
        }
        render(<Kontrollert />);
        const th = screen.getAllByRole('columnheader')[0];
        expect(th.getAttribute('aria-sort')).toBe('descending');
        await act(async () => {});
        expect(th.querySelectorAll('.ix-table__sort-icon > ix-icon')).toHaveLength(3);

        fireEvent.click(within(th).getByRole('button'));
        expect(th.hasAttribute('aria-sort')).toBe(false);
    });
});

describe('Table valg', () => {
    it('legger til checkbox i header og rader, med navn fra props', () => {
        render(<Regninger variant="multi-select" selectAllLabel="Velg alle" />);
        expect(screen.getByRole('checkbox', { name: 'Velg alle' })).toBeTruthy();
        expect(screen.getByRole('checkbox', { name: 'Velg Mobiloperatør' })).toBeTruthy();
        expect(screen.getAllByRole('checkbox')).toHaveLength(4);
    });

    it('rapporterer valgte nøkler og markerer raden, ukontrollert', () => {
        const onSelectionChange = vi.fn();
        render(
            <Regninger
                variant="multi-select"
                selectAllLabel="Velg alle"
                defaultSelectedKeys={['strom']}
                onSelectionChange={onSelectionChange}
            />
        );
        const strom = screen.getByRole('checkbox', { name: 'Velg Strømleverandør' }) as HTMLInputElement;
        expect(strom.checked).toBe(true);
        expect(strom.closest('tr')!.hasAttribute('data-selected')).toBe(true);

        fireEvent.click(screen.getByRole('checkbox', { name: 'Velg Borettslaget' }));
        expect(onSelectionChange).toHaveBeenLastCalledWith(['strom', 'borett']);
    });

    it('velger alle fra headeren og oppdaterer utvalget i toolbaren', () => {
        const onSelectionChange = vi.fn();
        const { container } = render(
            <Regninger
                variant="multi-select"
                selectAllLabel="Velg alle"
                onSelectionChange={onSelectionChange}
                toolbar={
                    <Table.Toolbar
                        selectionActions={<button type="button">Godkjenn</button>}
                        selectedLabel={(n) => `${n} valgt`}
                    />
                }
            />
        );
        const selection = container.querySelector<HTMLElement>('.ix-table__selection')!;
        expect(selection.hidden).toBe(true);

        fireEvent.click(screen.getByRole('checkbox', { name: 'Velg alle' }));
        expect(onSelectionChange).toHaveBeenLastCalledWith(['strom', 'mobil', 'borett']);
        expect(selection.hidden).toBe(false);
        expect(selection.textContent).toContain('3 valgt');
        expect(container.querySelectorAll('tbody tr[data-selected]')).toHaveLength(3);
    });

    it('leser opp antallet React har rendret etter «velg alle»', async () => {
        render(
            <Regninger
                variant="multi-select"
                selectAllLabel="Velg alle"
                toolbar={
                    <Table.Toolbar
                        selectionActions={<button type="button">Godkjenn</button>}
                        selectedLabel={(n) => `${n} valgt`}
                    />
                }
            />
        );
        fireEvent.click(screen.getByRole('checkbox', { name: 'Velg alle' }));
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(screen.getByRole('status').textContent).toBe('3 valgt');
    });

    it('husker valg for rader som filtreres bort, og teller dem med', async () => {
        const onSelectionChange = vi.fn();
        function Filtrert({ skjul }: { skjul?: string }) {
            return (
                <Table
                    title="Regninger"
                    variant="multi-select"
                    selectAllLabel="Velg alle"
                    defaultSelectedKeys={['strom', 'mobil']}
                    onSelectionChange={onSelectionChange}
                    toolbar={
                        <Table.Toolbar
                            selectionActions={<button type="button">Godkjenn</button>}
                            selectedLabel={(n) => `${n} valgt`}
                        />
                    }
                >
                    <Table.Body>
                        {rows
                            .filter((r) => r.id !== skjul)
                            .map((r) => (
                                <Table.Row key={r.id} value={r.id} selectLabel={`Velg ${r.mottaker}`}>
                                    <Table.Cell>{r.mottaker}</Table.Cell>
                                </Table.Row>
                            ))}
                    </Table.Body>
                </Table>
            );
        }
        const { container, rerender } = render(<Filtrert />);
        rerender(<Filtrert skjul="strom" />);
        await act(async () => {});
        expect(onSelectionChange).not.toHaveBeenCalled();
        expect(container.querySelector('.ix-table__selection')!.textContent).toContain('2 valgt');

        rerender(<Filtrert />);
        await act(async () => {});
        expect((screen.getByRole('checkbox', { name: 'Velg Strømleverandør' }) as HTMLInputElement).checked).toBe(true);
        expect((screen.getByRole('checkbox', { name: 'Velg Mobiloperatør' }) as HTMLInputElement).checked).toBe(true);
    });
    it('beholder forhåndsvalget mens tabellen laster', () => {
        const onSelectionChange = vi.fn();
        const { rerender } = render(
            <Regninger
                variant="multi-select"
                selectAllLabel="Velg alle"
                loading
                loadingLabel="Laster"
                defaultSelectedKeys={['borett']}
                onSelectionChange={onSelectionChange}
            />
        );
        rerender(
            <Regninger
                variant="multi-select"
                selectAllLabel="Velg alle"
                loadingLabel="Laster"
                defaultSelectedKeys={['borett']}
                onSelectionChange={onSelectionChange}
            />
        );
        expect(onSelectionChange).not.toHaveBeenCalled();
        expect((screen.getByRole('checkbox', { name: 'Velg Borettslaget' }) as HTMLInputElement).checked).toBe(true);
    });

    it('teller med nøkler til rader som ikke er rendret, som på en annen side', () => {
        const { container } = render(
            <Regninger
                variant="multi-select"
                selectAllLabel="Velg alle"
                selectedKeys={['mobil', 'side-2']}
                toolbar={<Table.Toolbar selectedLabel={(n) => `${n} valgt`} />}
            />
        );
        expect(container.querySelector('.ix-table__selection')!.textContent).toBe('2 valgt');
        expect((screen.getByRole('checkbox', { name: 'Velg Mobiloperatør' }) as HTMLInputElement).checked).toBe(true);
    });
    it('tåler native selectionchange fra søkefeltet i toolbaren', () => {
        const onSelectionChange = vi.fn();
        render(
            <Regninger
                variant="multi-select"
                selectAllLabel="Velg alle"
                onSelectionChange={onSelectionChange}
                toolbar={<Table.Toolbar filters={<input type="search" aria-label="Søk i tabell" />} />}
            />
        );
        const search = screen.getByRole('searchbox');
        expect(() => search.dispatchEvent(new Event('selectionchange', { bubbles: true }))).not.toThrow();
        expect(onSelectionChange).not.toHaveBeenCalled();
    });

    it('viser antallet valgte også uten handlinger for utvalget', () => {
        const { container } = render(
            <Regninger
                variant="multi-select"
                selectAllLabel="Velg alle"
                defaultSelectedKeys={['mobil']}
                toolbar={<Table.Toolbar selectedLabel={(n) => `${n} valgt`} />}
            />
        );
        const selection = container.querySelector<HTMLElement>('.ix-table__selection')!;
        expect(selection.hidden).toBe(false);
        expect(selection.textContent).toBe('1 valgt');
    });

    it('speiler kontrollert utvalg inn i kontrollene og headeren', () => {
        const { rerender } = render(<Regninger variant="multi-select" selectAllLabel="Velg alle" selectedKeys={[]} />);
        rerender(<Regninger variant="multi-select" selectAllLabel="Velg alle" selectedKeys={['mobil']} />);
        const mobil = screen.getByRole('checkbox', { name: 'Velg Mobiloperatør' }) as HTMLInputElement;
        expect(mobil.checked).toBe(true);
        expect(mobil.closest('tr')!.hasAttribute('data-selected')).toBe(true);
        expect((screen.getByRole('checkbox', { name: 'Velg alle' }) as HTMLInputElement).indeterminate).toBe(true);
    });

    it('gir radioene et felles name som overlever re-render, uten name på checkboxer', () => {
        const { rerender } = render(<Regninger variant="single-select" title="A" />);
        const names = () => (screen.getAllByRole('radio') as HTMLInputElement[]).map((r) => r.name);
        const first = names();
        expect(first[0]).not.toBe('');
        expect(new Set(first).size).toBe(1);
        rerender(<Regninger variant="single-select" title="B" />);
        expect(names()).toEqual(first);

        rerender(<Regninger variant="multi-select" selectAllLabel="Velg alle" />);
        expect((screen.getAllByRole('checkbox') as HTMLInputElement[]).every((c) => c.name === '')).toBe(true);
    });

    it('holder en kontrollert nøkkel på en skjult rad uten løkke', () => {
        const onSelectionChange = vi.fn();
        render(
            <Table
                aria-label="T"
                variant="multi-select"
                selectAllLabel="Velg alle"
                selectedKeys={['a', 'b']}
                onSelectionChange={onSelectionChange}
            >
                <Table.Body>
                    <Table.Row value="a" selectLabel="Velg A" hidden>
                        <Table.Cell>A</Table.Cell>
                    </Table.Row>
                    <Table.Row value="b" selectLabel="Velg B">
                        <Table.Cell>B</Table.Cell>
                    </Table.Row>
                </Table.Body>
            </Table>
        );
        expect(onSelectionChange).not.toHaveBeenCalled();
        expect(document.querySelector<HTMLInputElement>('input[value="a"]')!.checked).toBe(true);
    });
    it('setter selectedKeys inn når verdien endres, men lar brukerens valg stå', () => {
        const onSelectionChange = vi.fn();
        function Godkjenning({ keys }: { keys: string[] }) {
            return (
                <Regninger
                    variant="multi-select"
                    selectAllLabel="Velg alle"
                    selectedKeys={keys}
                    onSelectionChange={onSelectionChange}
                />
            );
        }
        const { rerender } = render(<Godkjenning keys={['strom']} />);
        const strom = screen.getByRole('checkbox', { name: 'Velg Strømleverandør' }) as HTMLInputElement;
        const mobil = screen.getByRole('checkbox', { name: 'Velg Mobiloperatør' }) as HTMLInputElement;

        // Brukeren velger Mobil. Konsumenten oppdaterer ikke staten, men valget står.
        fireEvent.click(mobil);
        expect(onSelectionChange).toHaveBeenLastCalledWith(['strom', 'mobil']);
        rerender(<Godkjenning keys={['strom']} />);
        expect(mobil.checked).toBe(true);

        // Etter «Godkjenn» tømmer konsumenten utvalget.
        rerender(<Godkjenning keys={[]} />);
        expect(strom.checked).toBe(false);
        expect(mobil.checked).toBe(false);
        expect(onSelectionChange).toHaveBeenCalledTimes(1);
    });

    it('rendrer sorteringsikonene og statuselementet selv, så web componenten ikke legger inn noder', () => {
        const { container } = render(<Regninger loading loadingLabel="Laster" />);
        const sortButton = screen.getByRole('button', { name: 'Mottaker' });
        expect(sortButton.querySelectorAll('.ix-table__sort-icon')).toHaveLength(1);
        expect(Array.from(sortButton.querySelectorAll('ix-icon')).map((i) => i.getAttribute('data-sort-icon'))).toEqual(
            ['none', 'ascending', 'descending']
        );
        expect(container.querySelectorAll('ix-table > [data-field="status"]')).toHaveLength(1);
        expect(container.querySelector('ix-table')!.hasAttribute('data-sort-controlled')).toBe(true);
    });
    it('krysser ikke av andre rader uten value når én av dem velges', () => {
        render(
            <Table aria-label="T" variant="multi-select" selectAllLabel="Velg alle">
                <Table.Body>
                    {/* @ts-expect-error -- typen krever value med selectLabel. Testen sjekker at det tåles likevel. */}
                    <Table.Row selectLabel="Velg A">
                        <Table.Cell>A</Table.Cell>
                    </Table.Row>
                    {/* @ts-expect-error -- som over. */}
                    <Table.Row selectLabel="Velg B">
                        <Table.Cell>B</Table.Cell>
                    </Table.Row>
                </Table.Body>
            </Table>
        );
        fireEvent.click(screen.getByRole('checkbox', { name: 'Velg A' }));
        expect((screen.getByRole('checkbox', { name: 'Velg B' }) as HTMLInputElement).checked).toBe(false);
    });

    it('bruker radio med single-select, og name når det er gitt', () => {
        const onSelectionChange = vi.fn();
        render(<Regninger variant="single-select" name="mottaker" onSelectionChange={onSelectionChange} />);
        const radios = screen.getAllByRole('radio') as HTMLInputElement[];
        expect(radios).toHaveLength(3);
        expect(radios.every((r) => r.name === 'mottaker')).toBe(true);
        expect(screen.getAllByRole('columnheader')).toHaveLength(2);

        fireEvent.click(radios[1]);
        expect(onSelectionChange).toHaveBeenLastCalledWith(['mobil']);
    });
});

describe('Table ekspandering', () => {
    function Lan(props: { defaultExpanded?: boolean }) {
        return (
            <Table aria-label="Lån" variant="expandable">
                <Table.Header>
                    <Table.HeaderCell>Lån</Table.HeaderCell>
                </Table.Header>
                <Table.Body>
                    <Table.Row
                        expandLabel="Vis detaljer for Boliglån"
                        expandedContent={<p>Neste forfall</p>}
                        defaultExpanded={props.defaultExpanded}
                    >
                        <Table.Cell>Boliglån</Table.Cell>
                    </Table.Row>
                </Table.Body>
            </Table>
        );
    }

    it('rendrer knapp og skjult innhold koblet med aria-controls', () => {
        const { container } = render(<Lan />);
        const button = screen.getByRole('button', { name: 'Vis detaljer for Boliglån' });
        const content = container.querySelector<HTMLTableRowElement>('.ix-table__expanded')!;
        expect(button.getAttribute('aria-expanded')).toBe('false');
        expect(content.hidden).toBe(true);
        expect(button.getAttribute('aria-controls')).toBe(content.id);
        expect(content.querySelector('td > .ix-table__expanded-content')!.textContent).toBe('Neste forfall');
    });

    it('åpner og lukker via web componenten', () => {
        const { container } = render(<Lan />);
        fireEvent.click(screen.getByRole('button', { name: 'Vis detaljer for Boliglån' }));
        expect(container.querySelector<HTMLTableRowElement>('.ix-table__expanded')!.hidden).toBe(false);
    });

    it('starter åpen med defaultExpanded', () => {
        const { container } = render(<Lan defaultExpanded />);
        expect(container.querySelector<HTMLTableRowElement>('.ix-table__expanded')!.hidden).toBe(false);
    });

    it('gir headeren en tom td som kontrollcelle, ikke en tom th', () => {
        const { container } = render(<Lan />);
        expect(container.querySelector('thead td.ix-table__control')).toBeTruthy();
        expect(screen.getAllByRole('columnheader')).toHaveLength(1);
    });
});

describe('Table tilstander', () => {
    it('viser empty når det ikke er rader', () => {
        render(
            <Table aria-label="Treff">
                <Table.Header>
                    <Table.HeaderCell>Mottaker</Table.HeaderCell>
                </Table.Header>
                <Table.Body empty={<Table.Empty title="Ingen treff">Prøv et annet søk.</Table.Empty>}>{[]}</Table.Body>
            </Table>
        );
        expect(screen.getByText('Ingen treff').closest('tr')!.className).toBe('ix-table__empty');
        expect(screen.getByText('Prøv et annet søk.')).toBeTruthy();
    });

    it('viser loading i radområdet, setter aria-busy og leser opp loadingLabel én gang', async () => {
        const { container } = render(<Regninger loading loadingLabel="Laster" />);
        const table = screen.getByRole('table');
        expect(table.getAttribute('aria-busy')).toBe('true');
        expect(container.querySelectorAll('tbody tr')).toHaveLength(1);
        expect(container.querySelector('.ix-table__loading .ix-spinner')!.getAttribute('aria-hidden')).toBe('true');
        expect(screen.getAllByRole('status')).toHaveLength(1);
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 120));
        });
        expect(screen.getByRole('status').textContent).toBe('Laster');
        expect(screen.getAllByRole('columnheader')).toHaveLength(2);
    });

    it.each([
        ['nb', 'Laster'],
        ['nn', 'Lastar'],
        ['en', 'Loading'],
    ])('har innebygd loading-tekst på %s uten loadingLabel', async (lang, text) => {
        const { container } = render(
            <div lang={lang}>
                <Regninger loading />
            </div>
        );
        expect(container.querySelector('.ix-table__loading .ix-spinner')!.textContent).toBe(text);
        expect(container.querySelector('ix-table')!.hasAttribute('loading-label')).toBe(false);
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 120));
        });
        expect(screen.getByRole('status').textContent).toBe(text);
    });

    it('har bokmål uten lang, og loadingLabel vinner', () => {
        const { container, rerender } = render(<Regninger loading />);
        expect(container.querySelector('.ix-spinner')!.textContent).toBe('Laster');
        rerender(<Regninger loading loadingLabel="Henter betalinger" />);
        expect(container.querySelector('.ix-spinner')!.textContent).toBe('Henter betalinger');
        expect(container.querySelector('ix-table')!.getAttribute('loading-label')).toBe('Henter betalinger');
    });

    it('rendrer skeleton med valgfri header', () => {
        const { container } = render(
            <Table aria-label="Laster" loading loadingLabel="Laster">
                <Table.Skeleton columns={4} rows={2} header />
            </Table>
        );
        expect(container.querySelectorAll('thead tr.ix-table__skeleton th')).toHaveLength(4);
        expect(container.querySelectorAll('tbody tr.ix-table__skeleton')).toHaveLength(2);
        expect(container.querySelector('tbody tr')!.getAttribute('aria-hidden')).toBe('true');
    });
});

describe('Table HTML-attributter', () => {
    it('sender attributter og ref videre til Body, Header, Toolbar og Empty', () => {
        const body = createRef<HTMLTableSectionElement>();
        const header = createRef<HTMLTableSectionElement>();
        const toolbar = createRef<HTMLDivElement>();
        const empty = createRef<HTMLTableRowElement>();
        const { container } = render(
            <Table title="Regninger">
                <Table.Toolbar ref={toolbar} id="verktoy" className="ekstra" data-testid="tb" />
                <Table.Header ref={header} id="topp" lang="nb">
                    <Table.HeaderCell>Mottaker</Table.HeaderCell>
                </Table.Header>
                <Table.Body
                    ref={body}
                    id="rader"
                    data-testid="body"
                    empty={<Table.Empty ref={empty} title="Ingen treff" id="tom" className="min" />}
                />
            </Table>,
        );
        const tbody = container.querySelector('tbody')!;
        expect(tbody.id).toBe('rader');
        expect(tbody.getAttribute('data-testid')).toBe('body');
        expect(body.current).toBe(tbody);
        const thead = container.querySelector('thead')!;
        expect(thead.id).toBe('topp');
        expect(thead.getAttribute('lang')).toBe('nb');
        expect(header.current).toBe(thead);
        const tb = container.querySelector('.ix-table__toolbar')!;
        expect(tb.id).toBe('verktoy');
        expect(tb.getAttribute('data-testid')).toBe('tb');
        expect(tb.className).toBe('ix-table__toolbar ekstra');
        expect(toolbar.current).toBe(tb);
        const tr = container.querySelector('.ix-table__empty')!;
        expect(tr.id).toBe('tom');
        expect(tr.className).toBe('ix-table__empty min');
        expect(tr.getAttribute('title')).toBeNull();
        expect(empty.current).toBe(tr);
    });
});
