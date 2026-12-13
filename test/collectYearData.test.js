import { describe, it, expect, jest } from "@jest/globals";
import { collectYearData } from "../lib/features/collectYearData.js";
import { EXCLUSION_WORDS } from "../lib/constants/fillerWords.js";

const sec = (iso) => Math.floor(Date.parse(iso) / 1000);

function makeApp({ notes, contents, tasksByNote }) {
  return {
    filterNotes: jest.fn(async () => notes),
    getNoteContent: jest.fn(async ({ uuid }) => contents[uuid] || ""),
    getNoteTasks: jest.fn(async ({ uuid }) => tasksByNote[uuid] || []),
  };
}

// Local-time timestamps (no Z) keep weekday/hour assertions timezone-independent.
function wordLabFixture() {
  const notes = [
    { name: "Morning Pages Plan", uuid: "a", created: "2024-01-01T09:00:00", updated: "2024-01-01T09:00:00", tags: [], published: true },
    { name: "Morning Ritual", uuid: "b", created: "2024-01-05T09:00:00", updated: "2024-01-20T09:00:00", tags: [], shared: true },
    { name: null, uuid: "c", created: "2024-02-02T09:00:00", updated: "2024-02-02T09:00:00", tags: [], archived: true },
    { name: "Old", uuid: "d23", created: "2023-05-01T09:00:00", updated: "2023-05-01T09:00:00", tags: [] },
    { name: "Older A", uuid: "e22a", created: "2022-03-01T09:00:00", updated: "2022-03-01T09:00:00", tags: [] },
    { name: "Older B", uuid: "e22b", created: "2022-09-01T09:00:00", updated: "2022-09-01T09:00:00", tags: [] },
  ];
  const contents = {
    a: "morning pages daily morning pages journey journey journey extraordinary extraordinary extraordinary",
    b: "- alpha one\n- beta two\n- gamma three\nshort",
    c: "alpha beta gamma delta epsilon zeta eta theta",
  };
  const tasksByNote = {
    a: [
      { content: "plan the roadmap plan", completedAt: sec("2024-01-03T09:00:00"), createdAt: sec("2024-01-01T09:00:00"), victoryValue: 3, important: true, urgent: true },
      { important: true, urgent: false, isRepeating: true },
      { urgent: true },
      {},
      { completedAt: sec("2024-01-05T09:00:00"), createdAt: sec("2024-01-01T09:00:00"), victoryValue: 2.5 },
    ],
    b: [],
    c: [{ content: "roadmap review roadmap" }],
  };
  return makeApp({ notes, contents, tasksByNote });
}

describe("collectYearData — Happy Path (word lab)", () => {
  it("builds cumulative vocabulary growth by month", async () => {
    const data = await collectYearData(wordLabFixture(), { year: 2024, tagsArray: [], excludeSet: EXCLUSION_WORDS, topWords: 5 });
    expect(data.cumUniqueByMonth[0]).toBe(12);
    expect(data.cumUniqueByMonth[1]).toBe(17);
    expect(data.cumUniqueByMonth[11]).toBe(17);
    expect(data.uniqueWords).toBe(17);
  });

  it("computes hapax, token totals, longest words, and top bigrams", async () => {
    const data = await collectYearData(wordLabFixture(), { year: 2024, tagsArray: [], excludeSet: EXCLUSION_WORDS, topWords: 5 });
    expect(data.hapaxCount).toBe(10);
    expect(data.totalTokens).toBe(26);
    expect(data.longestWords[0]).toEqual({ word: "extraordinary", count: 3 });
    expect(data.topBigrams.some(b => b.phrase === "morning pages" && b.count === 2)).toBe(true);
  });

  it("counts the vault timeline across all years without fetching out-of-year content", async () => {
    const app = wordLabFixture();
    const data = await collectYearData(app, { year: 2024, tagsArray: [], excludeSet: EXCLUSION_WORDS, topWords: 5 });
    expect(data.vaultYears).toEqual([
      { year: 2022, count: 2 },
      { year: 2023, count: 1 },
      { year: 2024, count: 3 },
    ]);
    const fetchedUuids = app.getNoteContent.mock.calls.map(c => c[0].uuid);
    expect(fetchedUuids).toEqual(expect.arrayContaining(["a", "b", "c"]));
    expect(fetchedUuids).not.toContain("d23");
  });

  it("derives the longest dry spell and its comeback day", async () => {
    const data = await collectYearData(wordLabFixture(), { year: 2024, tagsArray: [], excludeSet: EXCLUSION_WORDS, topWords: 5 });
    expect(data.longestDrySpell).toEqual({ days: 14, before: "2024-01-05", after: "2024-01-20" });
    expect(data.busiestDay).toEqual({ date: "2024-01-01", wordCount: 11 });
    expect(data.dailyWordCounts).toEqual({ "2024-01-01": 11, "2024-01-05": 7, "2024-02-02": 8 });
  });

  it("classifies note styles and size buckets", async () => {
    const data = await collectYearData(wordLabFixture(), { year: 2024, tagsArray: [], excludeSet: EXCLUSION_WORDS, topWords: 5 });
    expect(data.noteStyles).toEqual({ Prose: 2, Lists: 1, Tables: 0, Code: 0 });
    expect(data.noteSizeBuckets.map(b => b.count)).toEqual([3, 0, 0, 0]);
  });

  it("collects sharing flags and lifespans for in-year notes only", async () => {
    const data = await collectYearData(wordLabFixture(), { year: 2024, tagsArray: [], excludeSet: EXCLUSION_WORDS, topWords: 5 });
    expect(data.sharing).toEqual({ published: 1, shared: 1, archived: 1, private: 0 });
    expect(data.revisitedNotes).toBe(1);
    expect(data.maxLifespanDays).toBe(15);
  });

  it("aggregates task quadrant, victory, completion time, and task/title vocabularies", async () => {
    const data = await collectYearData(wordLabFixture(), { year: 2024, tagsArray: [], excludeSet: EXCLUSION_WORDS, topWords: 5 });
    // avoid = 3: two flagless tasks on note A plus note C's flagless task.
    expect(data.taskQuadrant).toEqual({ doFirst: 1, schedule: 1, delegate: 1, avoid: 3 });
    expect(data.victoryTotal).toBe(5.5);
    expect(data.victoryByMonth[0]).toBe(5.5);
    expect(data.medianCompletionDays).toBe(3);
    expect(data.repeatingTasks).toBe(1);
    expect(data.taskTopWords[0]).toEqual({ word: "roadmap", count: 3 });
    expect(data.untitledNotes).toBe(1);
    expect(data.titleTopWords[0]).toEqual({ word: "morning", count: 2 });
    expect(data.writeClock[0][9]).toBe(1);
    expect(data.writeClock[4][9]).toBe(2);
    expect(data.busiestWriteSlot).toEqual({ weekday: 4, hour: 9, events: 2 });
  });
});

describe("collectYearData — Happy Path (content anatomy)", () => {
  it("counts structured markdown elements across notes", async () => {
    const anatomyMd = [
      "# Title One", "## Subtitle Two",
      "![harbor](https://img.example.com/a.png) and ![sunset](https://img.example.com/b.png)",
      "[a sunrise link](https://example.com/story)",
      "| col | col |", "|---|---|", "| 1 | 2 |",
      "```", "code();", "```",
      "- first item", "- second item", "1. numbered item",
      "> a quoted line",
      "Text with a note[^1] here.", "[^1]: the footnote definition",
      "planning pages planning",
    ].join("\n");
    const app = makeApp({
      notes: [{ name: "Anatomy", uuid: "n1", created: "2024-01-01T09:00:00", updated: "2024-01-11T15:00:00", tags: [], published: true }],
      contents: { n1: anatomyMd },
      tasksByNote: { n1: [] },
    });
    const data = await collectYearData(app, { year: 2024, tagsArray: [], excludeSet: EXCLUSION_WORDS, topWords: 5 });
    expect(data.contentAnatomy).toEqual({
      images: 2, links: 1, tableRows: 3, codeBlocks: 1, headings: 2, listItems: 3, quotes: 1, footnotes: 2,
    });
    expect(data.writeClock[3][15]).toBe(1);
    expect(data.maxLifespanDays).toBe(10);
    expect(data.medianCompletionDays).toBeNull();
  });
});

describe("collectYearData — Edge Cases", () => {
  it("returns zeroed aggregates for a year with no notes", async () => {
    const app = makeApp({ notes: [], contents: {}, tasksByNote: {} });
    const data = await collectYearData(app, { year: 2024, tagsArray: [], excludeSet: EXCLUSION_WORDS, topWords: 5 });
    expect(data.totalNotes).toBe(0);
    expect(data.uniqueWords).toBe(0);
    expect(data.busiestDay).toBeNull();
    expect(data.busiestMonth).toBeNull();
    expect(data.busiestWriteSlot).toBeNull();
    expect(data.longestDrySpell).toBeNull();
    expect(data.cumUniqueByMonth).toEqual(Array(12).fill(0));
    expect(data.vaultYears).toEqual([]);
  });

  it("counts a note that carries two selected tags only once", async () => {
    const shared = { name: "Shared", uuid: "shared", created: "2024-03-01T09:00:00", updated: "2024-03-02T09:00:00", tags: ["x", "y"] };
    const app = {
      filterNotes: jest.fn(async ({ tag }) => (tag === "x" || tag === "y" ? [shared] : [])),
      getNoteContent: jest.fn(async () => "alpha beta gamma"),
      getNoteTasks: jest.fn(async () => []),
    };
    const data = await collectYearData(app, { year: 2024, tagsArray: ["x", "y"], excludeSet: EXCLUSION_WORDS, topWords: 5 });
    expect(data.totalNotes).toBe(1);
    expect(data.totalStats.notesCreated).toBe(1);
    expect(data.totalStats.totalWords).toBe(3);
    expect(data.uniqueWords).toBe(3);
    expect(app.getNoteContent).toHaveBeenCalledTimes(1);
  });

  it("counts an edit-only day as part of the writing streak", async () => {
    // Created Jan 1, edited Jan 2: daily word counts only cover Jan 1, but the
    // streak should still see two consecutive writing days.
    const app = makeApp({
      notes: [{ name: "Edited", uuid: "e1", created: "2024-01-01T09:00:00", updated: "2024-01-02T09:00:00", tags: [] }],
      contents: { e1: "alpha beta" },
      tasksByNote: { e1: [] },
    });
    const data = await collectYearData(app, { year: 2024, tagsArray: [], excludeSet: EXCLUSION_WORDS, topWords: 5 });
    expect(data.writingDays).toBe(2);
    expect(data.longestStreakDays).toBe(2);
  });
});
