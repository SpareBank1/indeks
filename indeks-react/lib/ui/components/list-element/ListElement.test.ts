import { render } from '@testing-library/react';
import { createElement } from 'react';
import { expect, it } from 'vitest';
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
