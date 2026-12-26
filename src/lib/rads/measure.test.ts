import { describe, expect, it } from "vitest";
import { maxSize, meanSize, parseSizes } from "./measure";

describe("size fields", () => {
  it("reads one to three diameters, whatever separates them", () => {
    for (const text of ["1.6 1.2 1.1", "1.6x1.2x1.1", "1.6 × 1.2 × 1.1 cm", "1.6*1.2*1.1", "1.6, 1.2, 1.1"])
      expect(parseSizes(text), text).toEqual([1.6, 1.2, 1.1]);
    expect(parseSizes("1,6 x 1,2")).toEqual([1.6, 1.2]);
    expect(parseSizes(".8")).toEqual([0.8]);
    expect(parseSizes("1.")).toEqual([1]);
  });

  it("ignores text without a positive number", () => {
    for (const text of ["", " ", "cm", "0", "0.0"]) {
      expect(parseSizes(text), text).toEqual([]);
      expect(maxSize(text), text).toBeNull();
      expect(meanSize(text), text).toBeNull();
    }
  });

  it("takes the largest diameter, and the mean of two axes", () => {
    expect(maxSize("1.1 1.6 1.2")).toBe(1.6);
    expect(meanSize("7")).toBe(7);
    expect(meanSize("9 6")).toBe(7.5);
  });
});
