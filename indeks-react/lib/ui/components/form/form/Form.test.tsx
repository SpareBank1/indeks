import { createRef } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Form } from './Form';

describe('Form', () => {
    it('sender ref til form-elementet', () => {
        const ref = createRef<HTMLFormElement>();
        render(<Form ref={ref}>test</Form>);
        expect(ref.current?.tagName).toBe('FORM');
    });

    it('er en forwardRef-komponent', () => {
        expect((Form as { $$typeof?: symbol }).$$typeof).toBe(Symbol.for('react.forward_ref'));
    });
});
