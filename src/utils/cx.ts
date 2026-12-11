export type ClassValue = string | false | null | undefined;

/** Joins truthy class names with a single space. Deliberately tiny: no object or array syntax. */
export function cx(...values: ClassValue[]): string | undefined {
  let out = '';
  for (const value of values) {
    if (value) out = out ? `${out} ${value}` : value;
  }
  return out || undefined;
}
