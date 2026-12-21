// Lesing av token-filene. Holdt utenfor modellen, så tokens.ts er ren.

import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import type { TokensByType } from './tokens';

/** Alle filene slått sammen på toppnøkkel. Rekkefølgen styrer rekkefølgen i CSS-en. */
export function readTokens(dir: string): TokensByType {
    const trees: TokensByType = {};
    for (const file of readdirSync(dir)) {
        if (file.endsWith('.json')) Object.assign(trees, JSON.parse(readFileSync(join(dir, file), 'utf-8')));
    }
    return trees;
}
