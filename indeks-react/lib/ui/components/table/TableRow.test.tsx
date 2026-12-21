import { createRef } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Table } from './Table';
import { TableHeaderCell } from './TableHeader';
import { TableCell, TableRow } from './TableRow';

describe('TableRow', () => {
    it('sender ref til tr-elementet', () => {
        const ref = createRef<HTMLTableRowElement>();
        render(
            <Table aria-label="Test">
                <Table.Body>
                    <Table.Row ref={ref}>
                        <Table.Cell>a</Table.Cell>
                    </Table.Row>
                </Table.Body>
            </Table>
        );
        expect(ref.current?.tagName).toBe('TR');
    });

    it('er en forwardRef-komponent', () => {
        expect((TableRow as { $$typeof?: symbol }).$$typeof).toBe(Symbol.for('react.forward_ref'));
    });
});

describe('TableCell og TableHeaderCell', () => {
    it('sender ref til cellene', () => {
        const headerRef = createRef<HTMLTableCellElement>();
        const cellRef = createRef<HTMLTableCellElement>();
        const rowHeaderRef = createRef<HTMLTableCellElement>();
        render(
            <Table aria-label="Test">
                <Table.Header>
                    <Table.HeaderCell ref={headerRef}>Navn</Table.HeaderCell>
                    <Table.HeaderCell>Beløp</Table.HeaderCell>
                </Table.Header>
                <Table.Body>
                    <Table.Row>
                        <Table.Cell ref={rowHeaderRef} rowHeader>
                            a
                        </Table.Cell>
                        <Table.Cell ref={cellRef}>b</Table.Cell>
                    </Table.Row>
                </Table.Body>
            </Table>
        );
        expect(headerRef.current?.tagName).toBe('TH');
        expect(cellRef.current?.tagName).toBe('TD');
        expect(rowHeaderRef.current?.tagName).toBe('TH');
    });

    it('er forwardRef-komponenter', () => {
        expect((TableCell as { $$typeof?: symbol }).$$typeof).toBe(Symbol.for('react.forward_ref'));
        expect((TableHeaderCell as { $$typeof?: symbol }).$$typeof).toBe(Symbol.for('react.forward_ref'));
    });
});
