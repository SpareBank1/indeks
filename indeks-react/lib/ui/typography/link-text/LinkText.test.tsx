import { createRef } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LinkText } from './LinkText';

describe('LinkText', () => {
    it('sender ref til elementet', () => {
        const ref = createRef<HTMLElement>();
        const { container } = render(
            <LinkText href="#" ref={ref}>
                Lenke
            </LinkText>
        );
        expect(ref.current).toBe(container.firstElementChild);
    });

    it('sender ref til elementet fra as', () => {
        const ref = createRef<HTMLElement>();
        render(
            <LinkText as="button" ref={ref}>
                Lenke
            </LinkText>
        );
        expect(ref.current?.tagName).toBe('BUTTON');
    });

    it('er en forwardRef-komponent', () => {
        expect((LinkText as { $$typeof?: symbol }).$$typeof).toBe(Symbol.for('react.forward_ref'));
    });

    it('has neither data-active nor data-no-underline by default', () => {
        const { container } = render(<LinkText href="#">Lenke</LinkText>);
        const a = container.querySelector('a.ix-link-text')!;
        expect(a.hasAttribute('data-active')).toBe(false);
        expect(a.hasAttribute('data-no-underline')).toBe(false);
    });

    it('sets data-active when isActive', () => {
        const { container } = render(
            <LinkText href="#" isActive>
                Lenke
            </LinkText>
        );
        expect(container.querySelector('a')?.hasAttribute('data-active')).toBe(true);
    });

    it('sets data-no-underline when underline is false', () => {
        const { container } = render(
            <LinkText href="#" underline={false}>
                Lenke
            </LinkText>
        );
        expect(container.querySelector('a')?.hasAttribute('data-no-underline')).toBe(true);
    });

    it('has only the block class besides className', () => {
        const { container } = render(
            <LinkText href="#" isActive underline={false} className="custom">
                Lenke
            </LinkText>
        );
        expect(container.querySelector('a')?.className).toBe('ix-link-text custom');
    });
});
