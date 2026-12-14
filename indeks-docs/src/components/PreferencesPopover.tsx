import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import { Button } from '@sb1/indeks-react';
import { usePreferences } from '@site/src/preferences/PreferencesContext';
import styles from './PreferencesPopover.module.css';

type Props = {
    open: boolean;
    onClose: () => void;
    children: ReactNode;
    // Anchor-elementet popoveren skal plasseres ved.
    anchorRef: React.RefObject<HTMLElement | null>;
};

export function PreferencesPopover({ open, onClose, children, anchorRef }: Props) {
    const popoverRef = useRef<HTMLDivElement>(null);
    const openerRef = useRef<HTMLElement | null>(null);
    const { resetPreferences } = usePreferences();

    // Fokus inn ved åpning, så tastaturet kommer til valgene også når popoveren åpnes fra en
    // knapp i innholdet, langt unna tannhjulet i DOM-en.
    useEffect(() => {
        if (!open) return;
        openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        popoverRef.current?.querySelector<HTMLElement>('input, button, [href], [tabindex]:not([tabindex="-1"])')?.focus();
    }, [open]);

    // Esc i popoveren og «Lukk» gir fokus tilbake dit popoveren ble åpnet fra. Klikk utenfor gjør
    // det ikke, for da har brukeren alt valgt et annet sted.
    const lukkOgGiFokusTilbake = useCallback(() => {
        onClose();
        const opener = openerRef.current?.isConnected ? openerRef.current : anchorRef.current;
        opener?.focus();
    }, [onClose, anchorRef]);

    // Lukk på klikk utenfor.
    useEffect(() => {
        if (!open) return;
        const onPointerDown = (e: PointerEvent) => {
            const target = e.target as Node;
            if (popoverRef.current?.contains(target)) return;
            if (anchorRef.current?.contains(target)) return;
            onClose();
        };
        document.addEventListener('pointerdown', onPointerDown);
        return () => document.removeEventListener('pointerdown', onPointerDown);
    }, [open, onClose, anchorRef]);

    // Lukk på Escape.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            // Er fokus et annet sted på siden, gjelder Esc det brukeren holder på med der.
            if (popoverRef.current?.contains(document.activeElement)) lukkOgGiFokusTilbake();
            else onClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open, lukkOgGiFokusTilbake]);

    if (!open) return null;

    return (
        <div
            ref={popoverRef}
            className={styles.popover}
            role="dialog"
            aria-label="Innstillinger for dokumentasjonen"
        >
            <div className={styles.body}>{children}</div>
            <div className={styles.footer}>
                <Button variant="tertiary" size="sm" onClick={resetPreferences}>
                    Nullstill
                </Button>
                <Button variant="tertiary" size="sm" onClick={lukkOgGiFokusTilbake}>
                    Lukk
                </Button>
            </div>
        </div>
    );
}

export default PreferencesPopover;
