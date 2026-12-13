import { describe, it, expect } from "@jest/globals";
import { buildMonthlyReportSection } from "../lib/features/monthlyReport.js";

function fixture() {
  return {
    summary: "SUMMARY-TEXT",
    monthlyBreakdown: [
      { month: "January", stats: { notesCreated: 2, notesUpdated: 1, taskCount: 3, wordCount: 100 } },
      { month: "February", stats: { notesCreated: 0, notesUpdated: 0, taskCount: 0, wordCount: 0 } },
    ],
  };
}

describe("buildMonthlyReportSection — Happy Path", () => {
  it("includes the summary, breakdown heading, and a row per month", () => {
    const out = buildMonthlyReportSection(fixture());
    expect(out).toContain("SUMMARY-TEXT");
    expect(out).toContain("**Monthly Breakdown:**");
    expect(out).toContain("|**January**|2|1|3|100|");
    expect(out).toContain("|**February**|0|0|0|0|");
  });

  it("appends the Amplenote table totals row with =sum(above) formulas", () => {
    const out = buildMonthlyReportSection(fixture());
    expect(out).toContain("|**Total:**|=sum(above)|=sum(above)|=sum(above)|=sum(above)|");
  });

  it("adds the monthly trend footnote with per-month detail lines", () => {
    const out = buildMonthlyReportSection(fixture());
    expect(out).toContain("[Monthly Trend Text][^YTDW]");
    expect(out).toContain("January: notesCreated: 2, notesUpdated: 1, taskCount: 3, wordCount: 100");
    expect(out).toContain("February: notesCreated: 0, notesUpdated: 0, taskCount: 0, wordCount: 0");
  });
});

describe("buildMonthlyReportSection — Edge Cases", () => {
  it("handles an empty breakdown without throwing", () => {
    const out = buildMonthlyReportSection({ summary: "S", monthlyBreakdown: [] });
    expect(out).toContain("S");
    expect(out).toContain("|**Total:**|");
    expect(out).toContain("[^YTDW]: []()**Monthly Breakdown:**");
  });
});
