/**
 * Reads the diameters typed in one field, such as "1.6 x 1.2 x 1.1" or "8 6".
 * A comma between digits is a decimal comma when no point is used ("1,6 x 1,2").
 */
export function parseSizes(text: string): number[] {
  const source = text.includes(".") ? text : text.replace(/(\d),(\d)/g, "$1.$2");
  return (source.match(/\d*\.?\d+/g) ?? [])
    .map(Number)
    .filter((n) => n > 0)
    .slice(0, 3);
}

/** Largest diameter typed in the field. */
export function maxSize(text: string): number | null {
  const sizes = parseSizes(text);
  return sizes.length > 0 ? Math.max(...sizes) : null;
}

/** One number is taken as the mean; two are the long and short axes, and their mean is returned. */
export function meanSize(text: string): number | null {
  const sizes = parseSizes(text).slice(0, 2);
  return sizes.length > 0 ? sizes.reduce((a, b) => a + b, 0) / sizes.length : null;
}
