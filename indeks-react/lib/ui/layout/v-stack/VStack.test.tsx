import { createRef } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { VStack } from './VStack';

describe('VStack', () => {
    it('sender ref til elementet', () => {
        const ref = createRef<HTMLElement>();
        const { container } = render(<VStack ref={ref}>test</VStack>);
        expect(ref.current).toBe(container.firstElementChild);
    });

    it('sender ref til elementet fra as', () => {
        const ref = createRef<HTMLElement>();
        render(
            <VStack as="section" ref={ref}>
                test
            </VStack>
        );
        expect(ref.current?.tagName).toBe('SECTION');
    });

    it('er en forwardRef-komponent', () => {
        expect((VStack as { $$typeof?: symbol }).$$typeof).toBe(Symbol.for('react.forward_ref'));
    });

    it('renders ix-stack without vertical attribute for default start align', () => {
        const { container } = render(<VStack>test</VStack>);
        const el = container.firstElementChild!;
        expect(el.tagName.toLowerCase()).toBe('ix-stack');
        expect(el.hasAttribute('vertical')).toBe(false);
    });

    it('sets vertical="center" when align is center', () => {
        const { container } = render(<VStack align="center">test</VStack>);
        expect(container.firstElementChild!.getAttribute('vertical')).toBe('center');
    });

    it('sets vertical="end" when align is end', () => {
        const { container } = render(<VStack align="end">test</VStack>);
        expect(container.firstElementChild!.getAttribute('vertical')).toBe('end');
    });

    it('sets vertical="stretch" when align is stretch', () => {
        const { container } = render(<VStack align="stretch">test</VStack>);
        expect(container.firstElementChild!.getAttribute('vertical')).toBe('stretch');
    });

    it('sets gap attribute when gap is provided', () => {
        const { container } = render(<VStack gap="lg">test</VStack>);
        expect(container.firstElementChild!.getAttribute('gap')).toBe('lg');
    });

    it('forwards extra className', () => {
        const { container } = render(<VStack className="custom">test</VStack>);
        expect(container.firstElementChild!.classList).toContain('custom');
    });

    describe('with as prop', () => {
        it('renders the given element instead of ix-stack', () => {
            const { container } = render(<VStack as="ul">test</VStack>);
            expect(container.firstElementChild!.tagName.toLowerCase()).toBe('ul');
        });

        it('uses CSS classes instead of attributes', () => {
            const { container } = render(<VStack as="ul">test</VStack>);
            const el = container.firstElementChild!;
            expect(el.hasAttribute('vertical')).toBe(false);
            expect(el.classList).toContain('ix-stack');
        });

        it('applies no extra align class for default start', () => {
            const { container } = render(<VStack as="ul">test</VStack>);
            const classList = Array.from(container.firstElementChild!.classList);
            expect(classList.some((c) => c.includes('vertical'))).toBe(false);
        });

        it('applies align class for center', () => {
            const { container } = render(
                <VStack as="ul" align="center">
                    test
                </VStack>
            );
            expect(container.firstElementChild!.classList).toContain('ix-stack-vertical-center');
        });

        it('applies align class for stretch', () => {
            const { container } = render(
                <VStack as="ul" align="stretch">
                    test
                </VStack>
            );
            expect(container.firstElementChild!.classList).toContain('ix-stack-vertical-stretch');
        });

        it('applies gap class when gap is provided', () => {
            const { container } = render(
                <VStack as="ul" gap="sm">
                    test
                </VStack>
            );
            expect(container.firstElementChild!.classList).toContain('ix-gap-sm');
        });

        it('forwards extra className', () => {
            const { container } = render(
                <VStack as="ul" className="custom">
                    test
                </VStack>
            );
            expect(container.firstElementChild!.classList).toContain('custom');
        });
    });
});
