import { describe, it, expect, jest } from "@jest/globals";
import {
  fetchNoteHandles,
  getNoteTasks,
  getNoteContent,
  createReportNote,
  writeReportContent,
  deleteReportNote,
  openNote,
  attachImageToNote,
} from "../lib/api/notesApi.js";

function makeApp(overrides = {}) {
  return {
    filterNotes: jest.fn(async () => []),
    getNoteTasks: jest.fn(async () => []),
    getNoteContent: jest.fn(async () => ""),
    createNote: jest.fn(async () => "new-uuid"),
    replaceNoteContent: jest.fn(async () => {}),
    navigate: jest.fn(async () => {}),
    findNote: jest.fn(async () => ({ attachMedia: jest.fn(async () => "https://img.example.com/poster.png") })),
    ...overrides,
  };
}

describe("fetchNoteHandles — Happy Path", () => {
  it("fetches the whole vault group when no tags are given", async () => {
    const app = makeApp({ filterNotes: jest.fn(async () => [{ uuid: "u1" }]) });
    const handles = await fetchNoteHandles(app, []);
    expect(app.filterNotes).toHaveBeenCalledWith({ group: "^vault" });
    expect(handles).toEqual([{ uuid: "u1" }]);
  });

  it("preserves tag order under parallel fetching", async () => {
    const app = makeApp({
      filterNotes: jest.fn(async ({ tag }) => {
        if (tag === "slow") await new Promise(r => setTimeout(r, 25));
        return [{ uuid: tag }];
      }),
    });
    const handles = await fetchNoteHandles(app, ["slow", "fast"]);
    expect(handles.map(h => h.uuid)).toEqual(["slow", "fast"]);
  });

  it("de-duplicates notes that carry more than one selected tag", async () => {
    const shared = { uuid: "shared" };
    const onlyX = { uuid: "x-only" };
    const onlyY = { uuid: "y-only" };
    const app = makeApp({
      filterNotes: jest.fn(async ({ tag }) => ({
        x: [shared, onlyX],
        y: [shared, onlyY],
      }[tag] || [])),
    });
    const handles = await fetchNoteHandles(app, ["x", "y"]);
    expect(handles.map(h => h.uuid).sort()).toEqual(["shared", "x-only", "y-only"]);
    expect(handles.filter(h => h.uuid === "shared")).toHaveLength(1);
  });
});

describe("getNoteTasks / getNoteContent — Happy Path", () => {
  it("requests tasks including done ones (victory/completion data depends on it)", async () => {
    const app = makeApp();
    await getNoteTasks(app, "u1");
    expect(app.getNoteTasks).toHaveBeenCalledWith({ uuid: "u1" }, { includeDone: true });
  });

  it("fetches note content by uuid handle", async () => {
    const app = makeApp({ getNoteContent: jest.fn(async () => "# Hello") });
    await expect(getNoteContent(app, "u9")).resolves.toBe("# Hello");
    expect(app.getNoteContent).toHaveBeenCalledWith({ uuid: "u9" });
  });

  it("coerces null/undefined content to an empty string", async () => {
    const app = makeApp({ getNoteContent: jest.fn(async () => null) });
    await expect(getNoteContent(app, "u9")).resolves.toBe("");
  });
});

describe("createReportNote / writeReportContent / openNote — Happy Path", () => {
  it("creates, writes, and navigates using Amplenote URL shapes", async () => {
    const app = makeApp();
    await expect(createReportNote(app, "Report", ["-reports/-ytd-wrapper"])).resolves.toBe("new-uuid");
    expect(app.createNote).toHaveBeenCalledWith("Report", ["-reports/-ytd-wrapper"]);
    await writeReportContent(app, "new-uuid", "# Body");
    expect(app.replaceNoteContent).toHaveBeenCalledWith({ uuid: "new-uuid" }, "# Body");
    await openNote(app, "new-uuid");
    expect(app.navigate).toHaveBeenCalledWith("https://www.amplenote.com/notes/new-uuid");
  });

  it("deletes a report note via the host delete API when available", async () => {
    const app = makeApp({ deleteNote: jest.fn(async () => {}) });
    await deleteReportNote(app, "new-uuid");
    expect(app.deleteNote).toHaveBeenCalledWith({ uuid: "new-uuid" });
  });

  it("deleteReportNote is a safe no-op when the host has no delete API", async () => {
    const app = makeApp();
    await expect(deleteReportNote(app, "new-uuid")).resolves.toBeUndefined();
  });
});

describe("attachImageToNote — Happy Path", () => {
  it("embeds a valid poster data URL and returns its hosted URL", async () => {
    const app = makeApp();
    const url = await attachImageToNote(app, "n1", "data:image/png;base64,AAAA");
    expect(url).toBe("https://img.example.com/poster.png");
  });
});

describe("attachImageToNote — Edge Cases", () => {
  it("returns null for non-image payloads without calling the host", async () => {
    const app = makeApp();
    await expect(attachImageToNote(app, "n1", "https://example.com/x.png")).resolves.toBeNull();
    await expect(attachImageToNote(app, "n1", null)).resolves.toBeNull();
    expect(app.findNote).not.toHaveBeenCalled();
  });

  it("returns null for oversize data URLs over the 10MB (decoded-byte) cap", async () => {
    const app = makeApp();
    // Base64 expansion ~4/3: this many chars decode to just over 10MB.
    const huge = "data:image/png;base64," + "A".repeat(Math.ceil(10 * 1024 * 1024 * 4 / 3) + 8);
    await expect(attachImageToNote(app, "n1", huge)).resolves.toBeNull();
    expect(app.findNote).not.toHaveBeenCalled();
  });

  it("accepts a large-but-under-cap image measured in bytes", async () => {
    const app = makeApp();
    // ~9MB decoded: under the byte cap even though the string exceeds 9M chars.
    const ok = "data:image/png;base64," + "A".repeat(9 * 1024 * 1024);
    await expect(attachImageToNote(app, "n1", ok)).resolves.toBe("https://img.example.com/poster.png");
  });
});
