import type { ThemeDefinition } from '../tokens/types.ts';
import { editorial } from './editorial.ts';
import { neoBrutalist } from './neo-brutalist.ts';
import { neutral } from './neutral.ts';

export { editorial, neoBrutalist, neutral };

/** Registered themes, in display order. */
export const themes: ThemeDefinition[] = [neutral, neoBrutalist, editorial];
