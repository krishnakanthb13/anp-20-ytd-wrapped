import { describe, it, expect } from "@jest/globals";
import { getMonth, filterByCreatedYear, toUUIDs, buildReportNoteName } from "../lib/utils/dateUtils.js";

describe("getMonth — Happy Path", () => {
  it("returns 1-based month numbers", () => {
    expect(getMonth("2024-01-15T12:00:00")).toBe(1);
    expect(getMonth("2024-06-15T12:00:00")).toBe(6);
    expect(getMonth("2024-12-15T12:00:00")).toBe(12);
  });
});

describe("filterByCreatedYear — Happy Path", () => {
  it("keeps only notes created in the target year, preserving order", () => {
    const notes = [
      { uuid: "a", created: "2024-03-01T12:00:00" },
      { uuid: "b", created: "2023-03-01T12:00:00" },
      { uuid: "c", created: "2024-11-01T12:00:00" },
    ];
    expect(filterByCreatedYear(notes, 2024).map(n => n.uuid)).toEqual(["a", "c"]);
  });
});

describe("filterByCreatedYear — Edge Cases", () => {
  it("returns an empty array when nothing matches", () => {
    expect(filterByCreatedYear([{ uuid: "x", created: "2022-01-01T12:00:00" }], 2024)).toEqual([]);
    expect(filterByCreatedYear([], 2024)).toEqual([]);
  });
});

describe("toUUIDs — Happy Path", () => {
  it("maps handles to their uuids", () => {
    expect(toUUIDs([{ uuid: "u1" }, { uuid: "u2" }])).toEqual(["u1", "u2"]);
    expect(toUUIDs([])).toEqual([]);
  });
});

describe("buildReportNoteName — Happy Path", () => {
  it("builds a YYMMDD_HHMMSS YTD Wrapper name from the given date", () => {
    const name = buildReportNoteName(new Date(2024, 1, 29, 12, 34, 56));
    expect(name).toMatch(/^\d{6}_123456 YTD Wrapper$/);
  });

  it("defaults to the current date", () => {
    expect(buildReportNoteName()).toMatch(/^\d{6}_\d{6} YTD Wrapper$/);
  });
});
