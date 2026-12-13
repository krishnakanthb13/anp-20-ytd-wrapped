import { describe, it, expect } from "@jest/globals";
import { parseTags } from "../lib/utils/tagUtils.js";

describe("parseTags — Happy Path", () => {
  it("splits, trims, and drops empty entries while preserving order", () => {
    expect(parseTags("journal, travel ,,work")).toEqual(["journal", "travel", "work"]);
  });
});

describe("parseTags — Edge Cases", () => {
  it("returns an empty array for nullish/blank input", () => {
    expect(parseTags("")).toEqual([]);
    expect(parseTags(null)).toEqual([]);
    expect(parseTags(undefined)).toEqual([]);
    expect(parseTags("  ,  ")).toEqual([]);
  });
});
