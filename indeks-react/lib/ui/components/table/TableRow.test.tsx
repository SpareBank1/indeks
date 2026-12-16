import { createRef } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Table } from './Table';
import { TableRow } from './TableRow';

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
