import { describe, it, expect } from "@jest/globals";
import { buildViewerHtml } from "../lib/ui/viewerTemplate.js";
import { MONTH_NAMES } from "../lib/constants/defaults.js";

function emptyMonth() {
  return { notesCreated: 0, notesUpdated: 0, taskCount: 0, wordCount: 0 };
}

function makeData(overrides = {}) {
  const monthlyStats = Array.from({ length: 12 }, emptyMonth);
  monthlyStats[0] = { notesCreated: 2, notesUpdated: 1, taskCount: 2, wordCount: 21 };
  monthlyStats[1] = { notesCreated: 1, notesUpdated: 1, taskCount: 0, wordCount: 8 };
  return {
    year: 2024,
    tagsArray: [],
    topWords: 5,
    totalNotes: 3,
    totalStats: { notesCreated: 3, notesUpdated: 2, totalTasks: 2, tasksDone: 1, tasksDismissed: 0, tasksOpen: 1, totalWords: 29 },
    monthlyStats,
    monthNames: MONTH_NAMES,
    uniqueWords: 17,
    writingDays: 3,
    dailyWordCounts: { "2024-01-01": 11, "2024-01-05": 10, "2024-02-02": 8 },
    busiestDay: { date: "2024-01-01", wordCount: 11 },
    longestStreakDays: 1,
    writeClock: Array.from({ length: 7 }, () => Array(24).fill(0)),
    busiestWriteSlot: { weekday: 0, hour: 9, events: 2 },
    taskQuadrant: { doFirst: 1, schedule: 0, delegate: 0, avoid: 1 },
    victoryTotal: 3,
    victoryByMonth: Array(12).fill(0),
    medianCompletionDays: 2,
    repeatingTasks: 0,
    sharing: { published: 1, shared: 0, archived: 0, private: 2 },
    revisitedNotes: 1,
    medianLifespanDays: 15,
    maxLifespanDays: 15,
    contentAnatomy: { images: 2, links: 1, tableRows: 3, codeBlocks: 1, headings: 2, listItems: 3, quotes: 1, footnotes: 2 },
    cumUniqueByMonth: [12, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17],
    hapaxCount: 10,
    totalTokens: 26,
    longestWords: [{ word: "extraordinary", count: 3 }],
    topBigrams: [{ phrase: "morning pages", count: 2 }],
    vaultYears: [{ year: 2023, count: 1 }, { year: 2024, count: 3 }],
    longestDrySpell: { days: 14, before: "2024-01-05", after: "2024-01-20" },
    noteSizeBuckets: [
      { label: "Short · <100", count: 3 },
      { label: "Medium · 100–499", count: 0 },
      { label: "Long · 500–1,999", count: 0 },
      { label: "Epic · 2,000+", count: 0 },
    ],
    noteStyles: { Prose: 2, Lists: 1, Tables: 0, Code: 0 },
    taskTopWords: [{ word: "roadmap", count: 3 }],
    untitledNotes: 1,
    titleTopWords: [{ word: "morning", count: 2 }],
    avgWordsPerNote: 10,
    cloudWords: [{ word: "morning", count: 4, notesCount: 2, months: [4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], notes: [] }],
    reportTopWords: [{ word: "morning", count: 4 }],
    monthlyTopWord: MONTH_NAMES.map(() => null),
    busiestMonth: { index: 0, name: "January", wordCount: 21 },
    dominantWord: { word: "morning", count: 4 },
    longestNotes: [{ uuid: "u1", name: "Morning Pages", created: "2024-01-01T09:00:00", wordCount: 11 }],
    mostTaskedNotes: [],
    tagBreakdown: [],
    firstNote: { uuid: "u1", name: "Morning Pages", created: "2024-01-01T09:00:00" },
    lastNote: { uuid: "u3", name: "Last", created: "2024-02-02T09:00:00" },
    ...overrides,
  };
}

function clientScript(html) {
  return html.match(/<script>([\s\S]*)<\/script>/)[1];
}

describe("buildViewerHtml — Happy Path", () => {
  it("renders the dashboard with all major widgets", () => {
    const html = buildViewerHtml({ data: makeData(), styleProperties: "" });
    for (const needle of [
      "Your 2024 in Words", "Writing heatmap", "Writing clock", "Sharing &amp; lifespans",
      "Vocabulary growth", "Word lab", "Vault timeline", "Note styles", "Rhythm extras",
      "Note sizes", "Titles &amp; tasks", "Task patterns", "Anatomy of your notes", "Bookends",
    ]) {
      expect(html).toContain(needle);
    }
  });

  it("lays the heatmap out GitHub-style: months on top, Mon/Wed/Fri on the left, 366 leap-year cells", () => {
    const html = buildViewerHtml({ data: makeData(), styleProperties: "" });
    expect(html).toContain("grid-template-columns:28px repeat(53,minmax(10px,1fr))");
    expect(html).toContain("min-width:717px");
    expect(html).toContain('<span class="hm-month" style="grid-column:2;grid-row:1"');
    expect(html).toContain(">Jan</span>");
    expect(html).toContain(">Dec</span>");
    expect(html).toContain('<span class="hm-weekday" style="grid-column:1;grid-row:3"');
    expect(html).toContain(">Mon</span>");
    expect(html).toContain(">Wed</span>");
    expect(html).toContain(">Fri</span>");
    expect((html.match(/<span class="hm-cell" title=/g) || []).length).toBe(366);
  });

  it("places the writing clock beside sharing (span 7 + span 5, clock first)", () => {
    const html = buildViewerHtml({ data: makeData(), styleProperties: "" });
    expect(html).toContain('<section class="widget w-7">');
    expect(html).toContain('<section class="widget w-5">');
    expect(html.indexOf("Writing clock")).toBeLessThan(html.indexOf("Sharing &amp; lifespans"));
  });

  it("shows month-over-month word deltas on the rhythm bars", () => {
    const html = buildViewerHtml({ data: makeData(), styleProperties: "" });
    expect(html).toContain("▼62%");
    expect(html).toContain("bar-delta delta-down");
  });

  it("embeds a parseable client script", () => {
    const html = buildViewerHtml({ data: makeData(), styleProperties: "" });
    expect(() => new Function(clientScript(html))).not.toThrow();
  });

  it("puts a hover info button with reading guidance on every card", () => {
    const html = buildViewerHtml({ data: makeData(), styleProperties: "" });
    // 6 KPI stat cards + 20 dashboard widgets.
    expect((html.match(/class="info-btn"/g) || []).length).toBe(26);
    expect(html).toContain('data-tip="Your most frequent words');
    expect(html).toContain('data-tip="GitHub-style calendar');
    expect(html).toContain('aria-label="About this card"');
    expect(html).toContain(".info-btn::after");
    expect(html).toContain("content: attr(data-tip)");
  });

  it("uses the dark palette tokens in dark theme", () => {
    const html = buildViewerHtml({ data: makeData(), styleProperties: "", theme: "dark" });
    expect(html).toContain("--ytd-bg: #15120f");
  });
});

describe("buildViewerHtml — Regression (security fixes)", () => {
  it("escapes a hostile dominant word so it cannot break out of the inline script", () => {
    const data = makeData({ dominantWord: { word: "</script><script>alert(1)</script>", count: 9 } });
    const html = buildViewerHtml({ data, styleProperties: "" });
    expect((html.match(/<script>/g) || []).length).toBe(1);
    expect(html).toContain("\\u003c/script\\u003e");
  });

  it("escapes note titles against XSS in server-rendered lists", () => {
    const data = makeData({
      longestNotes: [{ uuid: "u1", name: "<script>alert(1)</script>", created: "2024-01-01T09:00:00", wordCount: 5 }],
    });
    const html = buildViewerHtml({ data, styleProperties: "" });
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;");
  });
});

describe("buildViewerHtml — Edge Cases", () => {
  it("renders the empty state when there are no notes", () => {
    const html = buildViewerHtml({ data: makeData({ totalNotes: 0 }), styleProperties: "" });
    expect(html).toContain("No notes found for 2024");
    expect(html).not.toContain("Writing heatmap");
  });

  it("hides the Save report button in the empty state", () => {
    const html = buildViewerHtml({ data: makeData({ totalNotes: 0 }), styleProperties: "" });
    expect(html).toMatch(/<button type="button" id="saveReport"[^>]*hidden>/);
  });
});
