import { describe, it, expect, jest } from "@jest/globals";
import { collectYearStats } from "../lib/features/yearStats.js";

function note(uuid, created, updated) {
  return { name: uuid, uuid, created, updated, tags: [] };
}

function makeApp() {
  const contents = {
    u1: "alpha beta alpha",
    u2: "",
    u3: "gamma delta epsilon",
  };
  const tasks = { u1: [{}, {}], u2: [], u3: [{}] };
  return {
    getNoteContent: jest.fn(async ({ uuid }) => contents[uuid]),
    getNoteTasks: jest.fn(async ({ uuid }) => tasks[uuid] ?? []),
  };
}

const handles = [
  note("u1", "2024-01-15T12:00:00", "2024-01-20T12:00:00"),
  note("u2", "2024-02-10T12:00:00", "2024-02-10T12:00:00"),
  note("u3", "2023-06-01T12:00:00", "2023-06-02T12:00:00"),
];

describe("collectYearStats — Happy Path", () => {
  it("collects monthly and total stats for the target year", async () => {
    const stats = await collectYearStats(handles, makeApp(), 2024);
    expect(stats.monthlyStats[0]).toMatchObject({ notesCreated: 1, notesUpdated: 1, taskCount: 2, wordCount: 3 });
    expect(stats.totalStats.notesCreated).toBe(2);
    expect(stats.totalStats.totalTasks).toBe(3);
  });

  it("builds the frequency counter in the same single pass as stats", async () => {
    const app = makeApp();
    const stats = await collectYearStats(handles, app, 2024);
    expect({ ...stats.wordCounter }).toEqual({ alpha: 2, beta: 1 });
    expect(app.getNoteContent).toHaveBeenCalledTimes(3);
  });

  it("formats a summary with the year totals", async () => {
    const stats = await collectYearStats(handles, makeApp(), 2024);
    const formatted = stats.getFormattedStats();
    expect(formatted.summary).toContain("**Year 2024 Summary:**");
    expect(formatted.summary).toContain("|**Total Notes Created**|2|");
    expect(formatted.monthlyBreakdown).toHaveLength(12);
    expect(formatted.monthlyBreakdown[0].month).toBe("January");
  });
});

describe("collectYearStats — Regression", () => {
  it("counts an empty note as 0 words (not 1)", async () => {
    const stats = await collectYearStats(handles, makeApp(), 2024);
    // Jan: 3 words from u1; Feb: empty u2 contributes 0.
    expect(stats.monthlyStats[1].wordCount).toBe(0);
    expect(stats.monthlyStats[0].wordCount).toBe(3);
  });
});
