import { createRef } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Heading } from './Heading';

describe('Heading', () => {
    it('sender ref til elementet', () => {
        const ref = createRef<HTMLHeadingElement>();
        const { container } = render(
            <Heading as="h2" ref={ref}>
                Tittel
            </Heading>
        );
        expect(ref.current).toBe(container.firstElementChild);
        expect(ref.current?.tagName).toBe('H2');
    });

    it('er en forwardRef-komponent', () => {
        expect((Heading as { $$typeof?: symbol }).$$typeof).toBe(Symbol.for('react.forward_ref'));
    });
});
