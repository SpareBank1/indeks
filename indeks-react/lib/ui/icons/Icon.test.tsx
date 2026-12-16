import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createElement, createRef } from 'react';
import { Icon } from './Icon';

describe('Icon', () => {
    it('sender aria-label videre', () => {
        const { container } = render(createElement(Icon, { name: 'home', 'aria-label': 'Gå til forsiden' }));
        const el = container.querySelector('ix-icon')!;
        expect(el.getAttribute('aria-label')).toBe('Gå til forsiden');
    });

    it('setter data-size-attributt for ikke-standard størrelser', () => {
        for (const size of ['sm', 'lg', 'xl'] as const) {
            const { container } = render(createElement(Icon, { name: 'home', size }));
            expect(container.querySelector('ix-icon')!.getAttribute('data-size')).toBe(size);
        }
    });

    it('utelater data-size-attributt for md (standard)', () => {
        const { container } = render(createElement(Icon, { name: 'home', size: 'md' }));
        expect(container.querySelector('ix-icon')!.hasAttribute('data-size')).toBe(false);
    });

    it('setter ix-icon-klasse', () => {
        const { container } = render(createElement(Icon, { name: 'home' }));
        expect(container.querySelector('ix-icon')!.classList.contains('ix-icon')).toBe(true);
    });

    it('sender HTML-attributter videre og beholder klassen', () => {
        const testid = { 'data-testid': 'i' };
        const { container } = render(
            createElement(Icon, { name: 'home', id: 'hjem', title: 'Hjem', className: 'ekstra', ...testid }),
        );
        const el = container.querySelector('ix-icon')!;
        expect(el.id).toBe('hjem');
        expect(el.getAttribute('title')).toBe('Hjem');
        expect(el.getAttribute('data-testid')).toBe('i');
        expect(el.className).toBe('ix-icon ekstra');
    });
});

describe('Icon ref', () => {
    it('sender ref til elementet', () => {
        const ref = createRef<HTMLElement>();
        const { container } = render(<Icon name="home" ref={ref} />);
        expect(ref.current).toBe(container.firstElementChild);
    });

    it('sender ref til elementet fra as', () => {
        const ref = createRef<HTMLElement>();
        render(<Icon name="home" as="span" ref={ref} />);
        expect(ref.current?.tagName).toBe('SPAN');
    });

    it('er en forwardRef-komponent', () => {
        expect((Icon as { $$typeof?: symbol }).$$typeof).toBe(Symbol.for('react.forward_ref'));
    });
});
