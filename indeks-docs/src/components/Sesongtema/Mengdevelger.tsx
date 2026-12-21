import { useId } from 'react';
import { RadioButton, RadioGroup } from '@sb1/indeks-react';
import { usePreferences } from '@site/src/preferences/PreferencesContext';
import type { Sesongmengde } from '@site/src/preferences/storage';

type Props = {
    legend: string;
    hideLegend?: boolean;
};

// Vises både i pillen og i innstillingspanelet, så navnet må være unikt.
export default function Mengdevelger({ legend, hideLegend }: Props) {
    const { preferences, setPreference } = usePreferences();
    const name = `sesongmengde-${useId()}`;
    return (
        <RadioGroup
            variant="chip"
            size="sm"
            legend={legend}
            hideLegend={hideLegend}
            name={name}
            value={preferences.sesongmengde}
            onChange={(e) => setPreference('sesongmengde', e.target.value as Sesongmengde)}
        >
            <RadioButton value="litt" label="Litt" />
            <RadioButton value="passe" label="Passe" />
            <RadioButton value="masse" label="Masse" />
        </RadioGroup>
    );
}
