import { describe, expect, it } from "vitest";
import { maxSize, meanSize, parseSizes, readSizes } from "./measure";

describe("size fields", () => {
  it("reads one to three diameters, whatever separates them", () => {
    for (const text of ["1.6 1.2 1.1", "1.6x1.2x1.1", "1.6 × 1.2 × 1.1 cm", "1.6*1.2*1.1", "1.6, 1.2, 1.1", "1.6 cm x 1.2cm X 1.1 CM"])
      expect(readSizes(text, "cm"), text).toEqual({ sizes: [1.6, 1.2, 1.1] });
    expect(parseSizes(".8", "cm")).toEqual([0.8]);
    expect(parseSizes("1.", "cm")).toEqual([1]);
    expect(parseSizes("8 x", "mm")).toEqual([8]);
    expect(readSizes(" ", "mm")).toEqual({ sizes: [] });
  });

  it("refuses text that could mean another size, and gives a reason", () => {
    const refused: [string, "mm" | "cm"][] = [
      ["1.5 cm", "mm"], ["15 mm", "cm"], ["8 mm x 0.6 cm", "mm"], ["1,200", "mm"], ["1,6 x 1,2", "cm"], ["8,6", "mm"],
      ["-15", "mm"], ["+15", "mm"], ["<6", "mm"], ["≥ 8", "mm"], ["~7", "mm"], ["6-8", "mm"], ["6/8", "mm"], ["8?", "mm"],
      ["1.6.2", "cm"], ["1e3", "mm"], ["cm", "cm"], ["about 8", "mm"], ["0", "mm"], ["0.9", "mm"], ["12 0.4", "mm"], ["0.0", "cm"], ["8 0", "mm"], ["1 2 3 4", "mm"],
    ];
    for (const [text, unit] of refused) {
      expect(readSizes(text, unit).sizes, text).toEqual([]);
      expect(readSizes(text, unit).error, text).toBeTruthy();
      expect(maxSize(text, unit), text).toBeNull();
      expect(meanSize(text, unit), text).toBeNull();
    }
  });

  it("takes the largest diameter, and the mean of two axes", () => {
    expect(maxSize("1.1 1.6 1.2", "cm")).toBe(1.6);
    expect(meanSize("7", "mm")).toBe(7);
    expect(meanSize("9 6", "mm")).toBe(7.5);
    expect(meanSize("7 x 3 x 9", "mm")).toBeNull();
  });
});
