export type SizeUnit = "mm" | "cm";

export interface SizeReading {
  /** As typed, in the unit of the field. Empty when the field is empty or cannot be read. */
  sizes: number[];
  /** Why the text cannot be read. The caller shows it and gives no category until it is corrected. */
  error?: string;
}

const SIZE = String.raw`(?:\d+\.?\d*|\.\d+)(?:\s*(?:mm|cm))?`;
const SIZES = new RegExp(String.raw`^${SIZE}(?:(?:\s*[x×*]\s*|\s*,\s+|\s+)${SIZE})*\s*[x×*,]?$`);

/**
 * Reads the diameters typed in one field, such as "1.6 x 1.2 x 1.1" or "8 6". Text that could mean
 * more than one size is refused, never interpreted: "1,200", "1.5 cm" in a field in mm, "-15", "<6".
 */
export function readSizes(text: string, unit: SizeUnit, max = 3): SizeReading {
  const source = text.trim().toLowerCase();
  if (!source) return { sizes: [] };
  const refuse = (error: string): SizeReading => ({ sizes: [], error });

  // "1,200" and "8,6" can be one number or two.
  if (/\d,\d/.test(source)) return refuse("Use a point for decimals and a space between sizes.");
  if ((source.match(/mm|cm/g) ?? []).some((u) => u !== unit))
    return refuse(unit === "mm" ? "This field is in mm. Please type the size in mm." : "This field is in cm. Please type the size in cm.");
  if (!SIZES.test(source)) return refuse("Type numbers only, without signs or words.");

  const sizes = (source.match(/\d+\.?\d*|\.\d+/g) ?? []).map(Number);
  if (sizes.some((n) => n === 0)) return refuse("A size must be larger than 0.");
  // A size this small in mm was probably typed in cm.
  if (unit === "mm" && sizes.some((n) => n < 1)) return refuse("Sizes in mm must be 1 or larger. Check that the size was not typed in cm.");
  if (sizes.length > max) return refuse(max === 1 ? "Type one number." : max === 2 ? "Type one or two sizes." : "Type up to three sizes.");
  return { sizes };
}

/** The diameters in the field; none when it is empty or cannot be read. */
export function parseSizes(text: string, unit: SizeUnit, max?: number): number[] {
  return readSizes(text, unit, max).sizes;
}

/** Largest diameter typed in the field. */
export function maxSize(text: string, unit: SizeUnit): number | null {
  const sizes = parseSizes(text, unit);
  return sizes.length > 0 ? Math.max(...sizes) : null;
}

/** One number is taken as the mean; two are the long and short axes, and their mean is returned. */
export function meanSize(text: string, unit: SizeUnit): number | null {
  const sizes = parseSizes(text, unit, 2);
  return sizes.length > 0 ? sizes.reduce((a, b) => a + b, 0) / sizes.length : null;
}
