import { createRef } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HStack } from './HStack';

describe('HStack', () => {
    it('sender ref til elementet', () => {
        const ref = createRef<HTMLElement>();
        const { container } = render(<HStack ref={ref}>test</HStack>);
        expect(ref.current).toBe(container.firstElementChild);
    });

    it('sender ref til elementet fra as', () => {
        const ref = createRef<HTMLElement>();
        render(
            <HStack as="section" ref={ref}>
                test
            </HStack>
        );
        expect(ref.current?.tagName).toBe('SECTION');
    });

    it('er en forwardRef-komponent', () => {
        expect((HStack as { $$typeof?: symbol }).$$typeof).toBe(Symbol.for('react.forward_ref'));
    });

    it('renders ix-stack with horizontal attribute', () => {
        const { container } = render(<HStack>test</HStack>);
        const el = container.firstElementChild!;
        expect(el.tagName.toLowerCase()).toBe('ix-stack');
        expect(el.hasAttribute('horizontal')).toBe(true);
    });

    it('sets horizontal="start" when align is start', () => {
        const { container } = render(<HStack align="start">test</HStack>);
        expect(container.firstElementChild!.getAttribute('horizontal')).toBe('start');
    });

    it('sets horizontal="end" when align is end', () => {
        const { container } = render(<HStack align="end">test</HStack>);
        expect(container.firstElementChild!.getAttribute('horizontal')).toBe('end');
    });

    it('sets horizontal="stretch" when align is stretch', () => {
        const { container } = render(<HStack align="stretch">test</HStack>);
        expect(container.firstElementChild!.getAttribute('horizontal')).toBe('stretch');
    });

    it('sets gap attribute when gap is provided', () => {
        const { container } = render(<HStack gap="md">test</HStack>);
        expect(container.firstElementChild!.getAttribute('gap')).toBe('md');
    });

    it('forwards extra className', () => {
        const { container } = render(<HStack className="custom">test</HStack>);
        expect(container.firstElementChild!.classList).toContain('custom');
    });

    describe('with as prop', () => {
        it('renders the given element instead of ix-stack', () => {
            const { container } = render(<HStack as="nav">test</HStack>);
            expect(container.firstElementChild!.tagName.toLowerCase()).toBe('nav');
        });

        it('uses CSS classes instead of attributes', () => {
            const { container } = render(<HStack as="nav">test</HStack>);
            const el = container.firstElementChild!;
            expect(el.hasAttribute('horizontal')).toBe(false);
            expect(el.classList).toContain('ix-stack-horizontal');
        });

        it('applies align class for start', () => {
            const { container } = render(
                <HStack as="nav" align="start">
                    test
                </HStack>
            );
            expect(container.firstElementChild!.classList).toContain('ix-stack-horizontal-start');
        });

        it('applies align class for stretch', () => {
            const { container } = render(
                <HStack as="nav" align="stretch">
                    test
                </HStack>
            );
            expect(container.firstElementChild!.classList).toContain('ix-stack-horizontal-stretch');
        });

        it('applies gap class when gap is provided', () => {
            const { container } = render(
                <HStack as="nav" gap="lg">
                    test
                </HStack>
            );
            expect(container.firstElementChild!.classList).toContain('ix-gap-lg');
        });

        it('forwards extra className', () => {
            const { container } = render(
                <HStack as="nav" className="custom">
                    test
                </HStack>
            );
            expect(container.firstElementChild!.classList).toContain('custom');
        });
    });
});
