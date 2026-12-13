import { describe, it, expect } from "@jest/globals";
import { mapWithConcurrency } from "../lib/utils/asyncUtils.js";

describe("mapWithConcurrency — Happy Path", () => {
  it("preserves result order and never exceeds the concurrency limit", async () => {
    let active = 0;
    let peak = 0;
    const results = await mapWithConcurrency([1, 2, 3, 4, 5], 2, async (n) => {
      active++;
      peak = Math.max(peak, active);
      await new Promise(r => setTimeout(r, 5));
      active--;
      return n * 10;
    });
    expect(results).toEqual([10, 20, 30, 40, 50]);
    expect(peak).toBeLessThanOrEqual(2);
  });
});

describe("mapWithConcurrency — Edge Cases", () => {
  it("handles an empty list", async () => {
    await expect(mapWithConcurrency([], 4, async (n) => n)).resolves.toEqual([]);
  });
});
