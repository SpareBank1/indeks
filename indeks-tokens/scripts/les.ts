// Lesing av token-filene. Holdt utenfor modellen, så tokens.ts er ren.

import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import type { TokenTrær } from './tokens';

/** Alle filene slått sammen på toppnøkkel. Rekkefølgen styrer rekkefølgen i CSS-en. */
export function lesTokens(mappe: string): TokenTrær {
    const trær: TokenTrær = {};
    for (const fil of readdirSync(mappe)) {
        if (fil.endsWith('.json')) Object.assign(trær, JSON.parse(readFileSync(join(mappe, fil), 'utf-8')));
    }
    return trær;
}
