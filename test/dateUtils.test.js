import { describe, it, expect } from "@jest/globals";
import {
  localYear,
  localDayKey,
  dayKeyToIndex,
  dayDiff,
  filterByCreatedYear,
  toUUIDs,
  buildReportNoteName,
} from "../lib/utils/dateUtils.js";

describe("localYear / localDayKey — Happy Path", () => {
  it("reads the local calendar year and day", () => {
    expect(localYear("2024-06-15T12:00:00")).toBe(2024);
    expect(localDayKey("2024-06-15T12:00:00")).toBe("2024-06-15");
  });
});

describe("localDayKey — Edge Cases", () => {
  it("returns NaN / empty string for invalid input", () => {
    expect(Number.isNaN(localYear("not-a-date"))).toBe(true);
    expect(localDayKey("not-a-date")).toBe("");
  });
});

describe("dayKeyToIndex — Happy Path", () => {
  it("maps consecutive calendar days to consecutive integers", () => {
    const a = dayKeyToIndex("2024-02-28");
    const b = dayKeyToIndex("2024-02-29");
    const c = dayKeyToIndex("2024-03-01");
    expect(b - a).toBe(1);
    expect(c - b).toBe(1);
  });
});

describe("dayDiff — Happy Path", () => {
  it("returns whole-day differences that ignore DST/time-of-day", () => {
    expect(dayDiff("2024-01-05T09:00:00", "2024-01-20T09:00:00")).toBe(15);
    expect(dayDiff("2024-01-01T23:00:00", "2024-01-02T01:00:00")).toBe(1);
    expect(dayDiff("2024-01-01T00:00:00", "2024-01-01T23:59:00")).toBe(0);
  });
});

describe("dayDiff — Edge Cases", () => {
  it("returns null for invalid dates", () => {
    expect(dayDiff("nope", "2024-01-01T00:00:00")).toBeNull();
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
  it("builds a YYMMDD_HHMMSS YTD Wrapper name from the given local date", () => {
    const name = buildReportNoteName(new Date(2024, 1, 29, 12, 34, 56));
    expect(name).toBe("240229_123456 YTD Wrapper");
  });

  it("uses the same local clock for the date and the time halves (no UTC/local mix)", () => {
    // Late-evening local time must not borrow the UTC date.
    const name = buildReportNoteName(new Date(2024, 1, 29, 23, 30, 0));
    expect(name).toBe("240229_233000 YTD Wrapper");
  });

  it("defaults to the current date", () => {
    expect(buildReportNoteName()).toMatch(/^\d{6}_\d{6} YTD Wrapper$/);
  });
});
