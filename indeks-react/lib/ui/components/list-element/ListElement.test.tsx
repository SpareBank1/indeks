import { render } from '@testing-library/react';
import { createElement, createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { ListElement } from './ListElement';

it('sender HTML-attributter videre og beholder klassen', () => {
    const testid = { 'data-testid': 'le' };
    const { container } = render(
        createElement(ListElement, { as: 'li', id: 'rad', lang: 'nb', className: 'ekstra', ...testid }),
    );
    const el = container.firstElementChild!;
    expect(el.tagName).toBe('LI');
    expect(el.id).toBe('rad');
    expect(el.getAttribute('lang')).toBe('nb');
    expect(el.getAttribute('data-testid')).toBe('le');
    expect(el.className).toBe('ix-list-element ekstra');
});

describe('ListElement ref', () => {
    it('sender ref til elementet', () => {
        const ref = createRef<HTMLElement>();
        const { container } = render(<ListElement ref={ref} />);
        expect(ref.current).toBe(container.firstElementChild);
    });

    it('sender ref til elementet fra as', () => {
        const ref = createRef<HTMLElement>();
        render(<ListElement as="li" ref={ref} />);
        expect(ref.current?.tagName).toBe('LI');
    });

    it('er en forwardRef-komponent', () => {
        expect((ListElement as { $$typeof?: symbol }).$$typeof).toBe(Symbol.for('react.forward_ref'));
    });
});
