import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { IxCombobox } from '@sb1/indeks-web';
import { lastEvent } from '../test-events';
import { Combobox, type ComboboxOption } from './Combobox';

// Kontrollert value går gjennom setteren til ix-combobox, så den må være
// registrert. De øvrige testene sjekker bare markup og events, og påvirkes ikke.
if (!customElements.get('ix-combobox')) {
    customElements.define('ix-combobox', IxCombobox);
}

const OPTIONS: ComboboxOption[] = [
    { value: 'no', label: 'Norge', description: '+47' },
    { value: 'se', label: 'Sverige' },
    { value: 'dk', label: 'Danmark', disabled: true },
];

function renderCombobox(props: Partial<React.ComponentProps<typeof Combobox>> = {}) {
    return render(<Combobox label="Land" options={OPTIONS} {...props} />);
}

describe('Combobox', () => {
    it('rendrer label koblet til input via htmlFor/id', () => {
        renderCombobox({ id: 'land' });
        const input = screen.getByRole('combobox');
        const label = document.querySelector('label');
        expect(input.id).toBe('land');
        expect(label?.htmlFor).toBe('land');
    });

    it('genererer id automatisk når id ikke er satt', () => {
        renderCombobox();
        const input = screen.getByRole('combobox');
        expect(input.id).toBeTruthy();
        expect(document.querySelector('label')?.htmlFor).toBe(input.id);
    });

    it('rendrer alle options med data-value', () => {
        const { container } = renderCombobox();
        const opts = container.querySelectorAll('.ix-combobox__option');
        expect(opts).toHaveLength(3);
        expect(opts[0].getAttribute('data-value')).toBe('no');
    });

    it('rendrer beskrivelse (andrelinje) når satt', () => {
        const { container } = renderCombobox();
        const desc = container.querySelector('.ix-combobox__option-description');
        expect(desc?.textContent).toBe('+47');
    });

    it('markerer disabled option med aria-disabled', () => {
        const { container } = renderCombobox();
        const dk = container.querySelector('[data-value="dk"]');
        expect(dk?.getAttribute('aria-disabled')).toBe('true');
    });

    it('rendrer chips-wrapper kun i multi', () => {
        const { container, rerender } = renderCombobox();
        expect(container.querySelector('[data-field="chips"]')).toBeNull();
        rerender(<Combobox label="Land" options={OPTIONS} noHitsText="Ingen treff" multiple />);
        expect(container.querySelector('[data-field="chips"]')).not.toBeNull();
    });

    it('setter multiple-attributt på ix-combobox i multi', () => {
        const { container } = renderCombobox({ multiple: true });
        expect(container.querySelector('ix-combobox')?.hasAttribute('multiple')).toBe(true);
    });

    it('rendrer skjult select med name for form-innsending', () => {
        const { container } = renderCombobox({ name: 'land' });
        const select = container.querySelector('select[data-field="native"]');
        expect(select).not.toBeNull();
        expect(select?.getAttribute('name')).toBe('land');
    });

    it('sender noHitsText til data-no-hits-text og lar WC eie live-regionen', () => {
        const { container } = renderCombobox({ noHitsText: 'Fant ingenting' });
        const host = container.querySelector('ix-combobox');
        expect(host?.getAttribute('data-no-hits-text')).toBe('Fant ingenting');
        // no-hits er en role="status" live region: WC-en starter den tom (skjult
        // av CSS :empty) og fyller inn teksten fra data-no-hits-text ved 0 treff.
        const noHits = container.querySelector('.ix-combobox__no-hits');
        expect(noHits).not.toBeNull();
        expect(noHits?.getAttribute('role')).toBe('status');
        expect(noHits?.textContent).toBe('');
        expect(noHits?.hasAttribute('hidden')).toBe(false);
    });

    it('sender i18n-tekster videre til WC-attributter', () => {
        const { container } = renderCombobox({
            multiple: true,
            toggleLabel: 'Vis liste',
            removeChipLabel: 'fjern',
            chipsLabel: 'Valgte alternativer',
            arrowHintText: 'Bruk piltast',
        });
        const host = container.querySelector('ix-combobox');
        expect(host?.getAttribute('data-remove-chip-label')).toBe('fjern');
        expect(host?.getAttribute('data-chips-label')).toBe('Valgte alternativer');
        expect(host?.getAttribute('data-arrow-hint-text')).toBe('Bruk piltast');
        expect(container.querySelector('.ix-combobox__toggle')?.getAttribute('aria-label')).toBe('Vis liste');
    });

    it('har egne tekster fra web-komponenten uten tekst-props, og følger lang', () => {
        const { container } = render(
            <div lang="nn">
                <Combobox label="Land" options={OPTIONS} multiple />
            </div>
        );
        const host = container.querySelector('ix-combobox')!;
        expect(host.hasAttribute('data-no-hits-text')).toBe(false);
        expect(host.hasAttribute('data-chips-label')).toBe(false);
        expect(container.querySelector('.ix-combobox__toggle')?.getAttribute('aria-label')).toBe('Vis alternativ');
        expect(container.querySelector('[data-field="chips"]')?.getAttribute('aria-label')).toBe('Valde alternativ');
    });

    it('lar toggleLabel overstyre den innebygde teksten', () => {
        const { container } = renderCombobox({ toggleLabel: 'Vis land' });
        expect(container.querySelector('.ix-combobox__toggle')?.getAttribute('aria-label')).toBe('Vis land');
    });

    it('sender resultsText til data-results-text', () => {
        const { container } = renderCombobox({ resultsText: '{n} alternativer' });
        expect(container.querySelector('ix-combobox')?.getAttribute('data-results-text')).toBe('{n} alternativer');
    });

    it('markerer defaultValue som aria-selected (ukontrollert, single)', () => {
        const { container } = renderCombobox({ defaultValue: 'se' });
        expect(container.querySelector('[data-value="se"]')?.getAttribute('aria-selected')).toBe('true');
        // Single (APG): uvalgte har ikke aria-selected i det hele tatt.
        expect(container.querySelector('[data-value="no"]')?.hasAttribute('aria-selected')).toBe(false);
    });

    it('markerer value som aria-selected (kontrollert, multi)', () => {
        const { container } = renderCombobox({ multiple: true, value: ['no', 'se'], onChange: () => {} });
        expect(container.querySelector('[data-value="no"]')?.getAttribute('aria-selected')).toBe('true');
        expect(container.querySelector('[data-value="se"]')?.getAttribute('aria-selected')).toBe('true');
        expect(container.querySelector('[data-value="dk"]')?.getAttribute('aria-selected')).toBe('false');
    });

    it('speiler kontrollert value inn ved endring', () => {
        const { container, rerender } = renderCombobox({ value: 'no', onChange: () => {} });
        expect(container.querySelector('[data-value="no"]')?.getAttribute('aria-selected')).toBe('true');
        rerender(<Combobox label="Land" options={OPTIONS} noHitsText="x" value="se" onChange={() => {}} />);
        // Single (APG): forrige valg mister attributtet (ikke "false").
        expect(container.querySelector('[data-value="no"]')?.hasAttribute('aria-selected')).toBe(false);
        expect(container.querySelector('[data-value="se"]')?.getAttribute('aria-selected')).toBe('true');
    });

    describe('kontrollert value med registrert ix-combobox', () => {
        const input = (container: HTMLElement) => container.querySelector('input') as HTMLInputElement;
        const select = (container: HTMLElement) => container.querySelector('select') as HTMLSelectElement;
        const synlige = (container: HTMLElement) =>
            Array.from(container.querySelectorAll<HTMLElement>('.ix-combobox__option')).filter((o) => !o.hidden);

        it('single: feltet og den skjulte select-en følger ny value', () => {
            const { container, rerender } = renderCombobox({ name: 'land', value: 'no', onChange: () => {} });
            expect(input(container).value).toBe('Norge');
            rerender(
                <Combobox label="Land" options={OPTIONS} noHitsText="x" name="land" value="se" onChange={() => {}} />
            );
            expect(input(container).value).toBe('Sverige');
            expect(select(container).value).toBe('se');
        });

        it('single: ny value nullstiller et søk som står i feltet', () => {
            const { container, rerender } = renderCombobox({ value: 'no', onChange: () => {} });
            const field = input(container);
            field.value = 'sver';
            fireEvent.input(field);
            fireEvent.keyDown(field, { key: 'Escape' });
            rerender(<Combobox label="Land" options={OPTIONS} noHitsText="x" value="dk" onChange={() => {}} />);
            expect(field.value).toBe('Danmark');
            expect(synlige(container)).toHaveLength(OPTIONS.length);
        });

        it('single: tom value tømmer feltet', () => {
            const { container, rerender } = renderCombobox({ value: 'no', onChange: () => {} });
            rerender(<Combobox label="Land" options={OPTIONS} noHitsText="x" value="" onChange={() => {}} />);
            expect(input(container).value).toBe('');
            expect(select(container).value).toBe('');
        });

        it('multi: chips og den skjulte select-en følger ny value', () => {
            const props = { multiple: true, name: 'land', onChange: () => {} };
            const { container, rerender } = renderCombobox({ ...props, value: ['no'] });
            const chips = () => Array.from(container.querySelectorAll('.ix-chip')).map((c) => c.getAttribute('value'));
            expect(chips()).toEqual(['no']);
            rerender(<Combobox label="Land" options={OPTIONS} noHitsText="x" {...props} value={['se']} />);
            expect(chips()).toEqual(['se']);
            expect(Array.from(select(container).selectedOptions).map((o) => o.value)).toEqual(['se']);
        });
    });

    it('kaller onChange med syntetisk event (verdi i target.value, single)', () => {
        const onChange = vi.fn();
        const { container } = renderCombobox({ name: 'land', onChange });
        const no = container.querySelector<HTMLElement>('[data-value="no"]')!;
        no.setAttribute('aria-selected', 'true');
        container.querySelector('ix-combobox')!.dispatchEvent(new CustomEvent('change', { bubbles: true }));
        expect(lastEvent(onChange).type).toBe('change');
        expect(lastEvent(onChange).target).toMatchObject({ name: 'land', value: 'no' });
    });

    it('kaller onChange med array i target.value i multi', () => {
        const onChange = vi.fn();
        const { container } = renderCombobox({ name: 'land', multiple: true, onChange });
        container.querySelector('[data-value="no"]')!.setAttribute('aria-selected', 'true');
        container.querySelector('[data-value="se"]')!.setAttribute('aria-selected', 'true');
        container.querySelector('ix-combobox')!.dispatchEvent(new CustomEvent('change', { bubbles: true }));
        expect(lastEvent(onChange).type).toBe('change');
        expect(lastEvent(onChange).target).toMatchObject({ name: 'land', value: ['no', 'se'] });
    });

    it('kaller onBlur når fokus forlater komponenten', () => {
        const onBlur = vi.fn();
        const { container } = renderCombobox({ onBlur });
        const host = container.querySelector('ix-combobox')!;
        // relatedTarget utenfor host → fokus forlater komponenten.
        const outside = document.createElement('button');
        document.body.appendChild(outside);
        host.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: outside }));
        expect(onBlur).toHaveBeenCalledTimes(1);
        expect(lastEvent(onBlur).type).toBe('blur');
        // Delt syntetisk form: blur bærer nå også value (single, ingen valgt → '').
        expect(lastEvent(onBlur).target).toMatchObject({ name: '', value: '' });
        outside.remove();
    });

    it('kaller ikke onBlur ved intern fokusflytting innad i komponenten', () => {
        const onBlur = vi.fn();
        const { container } = renderCombobox({ onBlur });
        const host = container.querySelector('ix-combobox')!;
        // relatedTarget innenfor host (f.eks. input → toggle-knapp) → fortsatt fokusert.
        const toggle = container.querySelector('.ix-combobox__toggle')!;
        host.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: toggle }));
        expect(onBlur).not.toHaveBeenCalled();
    });

    it('rendrer error-span og aria-invalid ved feilmelding', () => {
        renderCombobox({ errorMessage: 'Påkrevd' });
        expect(document.querySelector('[data-field="error"]')?.textContent).toBe('Påkrevd');
        expect(screen.getByRole('combobox').getAttribute('aria-invalid')).toBe('true');
    });

    it('setter data-state på host ved feil', () => {
        const { container } = renderCombobox({ errorMessage: 'Påkrevd' });
        expect(container.querySelector('ix-combobox')?.getAttribute('data-state')).toBe('error');
    });

    it('setter disabled på host og input', () => {
        const { container } = renderCombobox({ disabled: true });
        expect(container.querySelector('ix-combobox')?.hasAttribute('disabled')).toBe(true);
    });

    it('rendrer ikke label-element når kun aria-label er satt', () => {
        const { container } = renderCombobox({ label: undefined, 'aria-label': 'Velg land' });
        expect(document.querySelector('label')).toBeNull();
        expect(screen.getByRole('combobox').getAttribute('aria-label')).toBe('Velg land');
        expect(container.querySelector('ix-combobox')?.hasAttribute('aria-label')).toBe(false);
    });

    it('sender className videre til ix-field', () => {
        const { container } = renderCombobox({ className: 'custom' });
        expect(container.querySelector('ix-field')?.classList.contains('custom')).toBe(true);
    });

    it('videresender ref til ix-combobox-elementet', () => {
        const ref = createRef<HTMLElement>();
        renderCombobox({ ref: ref as never });
        expect(ref.current?.tagName.toLowerCase()).toBe('ix-combobox');
    });

    it('setter placeholder på input', () => {
        renderCombobox({ placeholder: 'Søk …' });
        expect(screen.getByRole('combobox').getAttribute('placeholder')).toBe('Søk …');
    });
});
