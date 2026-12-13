import { describe, it, expect, jest } from "@jest/globals";
import { runYtdWrapped } from "../lib/features/ytdReport.js";

const baseNotes = [
  { name: "A", uuid: "u1", created: "2024-01-15T12:00:00", updated: "2024-01-20T12:00:00", tags: [] },
  { name: "B", uuid: "u2", created: "2023-06-01T12:00:00", updated: "2023-06-02T12:00:00", tags: [] },
  { name: "C", uuid: "u3", created: "2024-12-01T12:00:00", updated: "2024-12-02T12:00:00", tags: [] },
];

function makeApp(overrides = {}) {
  const captured = { written: null, contentCalls: 0, created: null };
  const app = {
    settings: { YTD_Year: 2024, Top_Number_of_Words: 2, TagS: "", Exclude_Words: "" },
    context: { pluginUUID: "plug-123" },
    prompt: jest.fn(async () => { throw new Error("prompt must not be called"); }),
    filterNotes: jest.fn(async () => baseNotes),
    getNoteContent: jest.fn(async ({ uuid }) => {
      captured.contentCalls++;
      return { u1: "hello world hello the a", u3: "world peace world" }[uuid];
    }),
    getNoteTasks: jest.fn(async ({ uuid }) => ({ u1: [{}, {}], u3: [{}] }[uuid] ?? [])),
    createNote: jest.fn(async (name, tags) => { captured.created = { name, tags }; return "new-uuid"; }),
    replaceNoteContent: jest.fn(async (arg, content) => { captured.written = { arg, content }; }),
    findNote: jest.fn(async () => ({ attachMedia: jest.fn(async () => "https://img.example.com/poster.png") })),
    ...overrides,
  };
  return { app, captured };
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const rows = MONTHS.map(m => (m === "January"
  ? { m, c: 1, u: 1, t: 2, w: 5 }
  : m === "December" ? { m, c: 1, u: 1, t: 1, w: 3 } : { m, c: 0, u: 0, t: 0, w: 0 }));
const trend = "**Monthly Breakdown:**" + rows.map(r => `\n${r.m}: notesCreated: ${r.c}, notesUpdated: ${r.u}, taskCount: ${r.t}, wordCount: ${r.w}`).join("");
const expectedExact =
  `# <mark>**Year 2024 Summary:**<!-- {"cycleColor":"56"} --></mark>\n| | |\n|-|-|\n|**Total Notes Created**|2|\n|**Total Notes Updated**|2|\n|**Total Tasks**|3|\n|**Total Words**|8|\n\n` +
  `---\n# <mark>**Monthly Breakdown:**<!-- {"cycleColor":"60"} --></mark>` +
  `\n| | | | | |\n|-|-|-|-|-|\n|**Month**|**Notes Created**|**Notes Last Updated**|**Task Count**|**Word Count**|` +
  rows.map(r => `\n|**${r.m}**|${r.c}|${r.u}|${r.t}|${r.w}|`).join("") +
  `\n|**Total:**|=sum(above)|=sum(above)|=sum(above)|=sum(above)|\n\n\n[Monthly Trend Text][^YTDW]\n[^YTDW]: []()${trend}\n` +
  `---\n# <mark>**Word Frequency Analysis**<!-- {"cycleColor":"57"} --></mark>\n` +
  `Showing top 2 words.\n| | |\n|-|-|\n| **Word** | **Count** |\n| world | 3 |\n| hello | 2 |` +
  `\n\nTotal unique words found: 3.\n\n---` +
  `\n> You can navigate to the [AN Plugin Settings](https://www.amplenote.com/account/plugins/plug-123) and update the parameters in the settings based on your requirements.\n> This report is generated at: X.\n> *User Input Details:* **Year:** 2024; **Limit:** 2; **Tags:** [All]`;
const normalize = (s) => s.replace(/generated at: [^\n]*\./, "generated at: X.");

describe("runYtdWrapped — Happy Path", () => {
  it("produces the exact expected markdown and fetches each note's content once", async () => {
    const { app, captured } = makeApp();
    const result = await runYtdWrapped(app, { zYear: 2024, topWords: 2, tagNames: "" });
    expect(result.noteUUID).toBe("new-uuid");
    expect(result.imageEmbedded).toBe(false);
    expect(normalize(captured.written.content)).toBe(expectedExact);
    expect(captured.contentCalls).toBe(2);
    expect(captured.created.tags).toEqual(["-reports/-ytd-wrapper"]);
  });

  it("embeds the poster image at the top when a data URL is supplied", async () => {
    const { app, captured } = makeApp();
    const result = await runYtdWrapped(app, {
      zYear: 2024, topWords: 2, tagNames: "", imageDataUrl: "data:image/png;base64,AAAA",
    });
    expect(result.imageEmbedded).toBe(true);
    expect(captured.written.content.startsWith("![](https://img.example.com/poster.png)\n\n---\n\n")).toBe(true);
  });
});

describe("runYtdWrapped — Regression", () => {
  it("applies the user's Exclude Words inside the markdown report too", async () => {
    const { app, captured } = makeApp();
    await runYtdWrapped(app, { zYear: 2024, topWords: 2, tagNames: "", excludeWords: "world" });
    expect(captured.written.content).not.toContain("| world |");
    expect(captured.written.content).toContain("| hello | 2 |");
    expect(captured.written.content).toContain("Total unique words found: 2.");
  });

  it("counts empty notes as zero words", async () => {
    const { app, captured } = makeApp({
      getNoteContent: jest.fn(async ({ uuid }) => (uuid === "u1" ? "" : "world peace world")),
    });
    await runYtdWrapped(app, { zYear: 2024, topWords: 2, tagNames: "" });
    expect(captured.written.content).toContain("|**Total Words**|3|");
  });

  it("falls back to a text-only note when poster attachment fails", async () => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const { app, captured } = makeApp({
      findNote: jest.fn(async () => ({ attachMedia: jest.fn(async () => { throw new Error("attach down"); }) })),
    });
    const result = await runYtdWrapped(app, {
      zYear: 2024, topWords: 2, tagNames: "", imageDataUrl: "data:image/png;base64,AAAA",
    });
    expect(result.imageEmbedded).toBe(false);
    expect(captured.written.content.startsWith("# <mark")).toBe(true);
    errSpy.mockRestore();
  });
});

describe("runYtdWrapped — Error Handling", () => {
  it("rejects when called without viewer params", async () => {
    const { app } = makeApp();
    await expect(runYtdWrapped(app)).rejects.toThrow(/requires viewer params/);
    await expect(runYtdWrapped(app, null)).rejects.toThrow(/requires viewer params/);
  });

  it("propagates report write failures instead of swallowing them", async () => {
    const { app } = makeApp({
      replaceNoteContent: jest.fn(async () => { throw new Error("write exploded"); }),
    });
    await expect(runYtdWrapped(app, { zYear: 2024, topWords: 2, tagNames: "" })).rejects.toThrow(/write exploded/);
  });

  it("cleans up the orphan report note when the content write fails", async () => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const deleteNote = jest.fn(async () => {});
    const { app } = makeApp({
      replaceNoteContent: jest.fn(async () => { throw new Error("write exploded"); }),
      deleteNote,
    });
    await expect(runYtdWrapped(app, { zYear: 2024, topWords: 2, tagNames: "" })).rejects.toThrow(/write exploded/);
    expect(deleteNote).toHaveBeenCalledWith({ uuid: "new-uuid" });
    errSpy.mockRestore();
  });

  it("drops empty tag entries so they never reach filterNotes as a blank tag", async () => {
    const { app } = makeApp();
    const filterNotes = jest.fn(async () => []);
    app.filterNotes = filterNotes;
    await runYtdWrapped(app, { zYear: 2024, topWords: 2, tagNames: "a,,b" });
    // Handles fetched per real tag only; empty tag is dropped before fetching.
    expect(filterNotes).toHaveBeenCalledTimes(2);
    expect(filterNotes.mock.calls.every(c => c[0].tag)).toBe(true);
  });
});
