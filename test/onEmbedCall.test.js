import { describe, it, expect, jest } from "@jest/globals";
import { handleEmbedCall } from "../lib/features/onEmbedCall.js";
import { EMBED_ACTIONS } from "../lib/constants/defaults.js";

function makeApp(overrides = {}) {
  return {
    settings: { YTD_Year: 2024, Top_Number_of_Words: 5, TagS: "", Exclude_Words: "" },
    context: {
      pluginUUID: "plug-1",
      lightDarkMode: "light",
      setEmbedHTML: jest.fn(),
      getStyleProperties: jest.fn(async () => ""),
      renderEmbed: jest.fn(async () => {}),
    },
    prompt: jest.fn(async () => null),
    setSetting: jest.fn(async () => {}),
    alert: jest.fn(),
    navigate: jest.fn(async () => {}),
    filterNotes: jest.fn(async () => [
      { name: "Note", uuid: "u1", created: "2024-01-01T09:00:00", updated: "2024-01-01T09:00:00", tags: [] },
    ]),
    getNoteContent: jest.fn(async () => "alpha beta gamma"),
    getNoteTasks: jest.fn(async () => []),
    createNote: jest.fn(async () => "report-uuid"),
    replaceNoteContent: jest.fn(async () => {}),
    findNote: jest.fn(async () => ({ attachMedia: jest.fn(async () => "https://img.example.com/p.png") })),
    ...overrides,
  };
}

describe("handleEmbedCall — Happy Path", () => {
  it("opens a note by UUID", async () => {
    const app = makeApp();
    const res = await handleEmbedCall(app, EMBED_ACTIONS.OPEN_NOTE, { noteUUID: "u1" });
    expect(res).toEqual({ ok: true });
    expect(app.navigate).toHaveBeenCalledWith("https://www.amplenote.com/notes/u1");
  });

  it("saves a report note and returns its UUID", async () => {
    const app = makeApp();
    const res = await handleEmbedCall(app, EMBED_ACTIONS.SAVE_REPORT, {});
    expect(res.ok).toBe(true);
    expect(res.noteUUID).toBe("report-uuid");
    expect(res.imageEmbedded).toBe(false);
  });

  it("applies settings from the prompt and re-renders the embed", async () => {
    const app = makeApp({ prompt: jest.fn(async () => ["2023", "travel", "10", "alpha"]) });
    const res = await handleEmbedCall(app, EMBED_ACTIONS.OPEN_SETTINGS_PROMPT, {});
    expect(res).toEqual({ ok: true });
    expect(app.setSetting).toHaveBeenCalledWith("YTD_Year", 2023);
    expect(app.context.renderEmbed).toHaveBeenCalledTimes(1);
  });
});

describe("handleEmbedCall — Edge Cases", () => {
  it("reports cancellation without saving anything", async () => {
    const app = makeApp({ prompt: jest.fn(async () => null) });
    const res = await handleEmbedCall(app, EMBED_ACTIONS.OPEN_SETTINGS_PROMPT, {});
    expect(res).toEqual({ ok: true, cancelled: true });
    expect(app.setSetting).not.toHaveBeenCalled();
  });

  it("rejects an out-of-range year without saving", async () => {
    const app = makeApp({ prompt: jest.fn(async () => ["1800", "", "5", ""]) });
    const res = await handleEmbedCall(app, EMBED_ACTIONS.OPEN_SETTINGS_PROMPT, {});
    expect(res.ok).toBe(false);
    expect(res.error).toContain("1900");
    expect(app.setSetting).not.toHaveBeenCalled();
  });

  it("rejects openNote without a UUID string", async () => {
    const app = makeApp();
    expect(await handleEmbedCall(app, EMBED_ACTIONS.OPEN_NOTE, {})).toMatchObject({ ok: false });
    expect(await handleEmbedCall(app, EMBED_ACTIONS.OPEN_NOTE, { noteUUID: 42 })).toMatchObject({ ok: false });
    expect(app.navigate).not.toHaveBeenCalled();
  });

  it("rejects UUID strings that could inject path/query fragments", async () => {
    const app = makeApp();
    for (const bad of ["../admin", "x?y=1", "a/b", "x#frag", ""]) {
      const res = await handleEmbedCall(app, EMBED_ACTIONS.OPEN_NOTE, { noteUUID: bad });
      expect(res.ok).toBe(false);
    }
    expect(app.navigate).not.toHaveBeenCalled();
  });

  it("rejects unknown actions", async () => {
    const app = makeApp();
    const res = await handleEmbedCall(app, "noSuchAction", {});
    expect(res.ok).toBe(false);
    expect(res.error).toContain("Unknown action");
  });
});

describe("handleEmbedCall — Error Handling", () => {
  it("converts a failed report write into ok:false with the error message", async () => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const app = makeApp({
      replaceNoteContent: jest.fn(async () => { throw new Error("write exploded"); }),
    });
    const res = await handleEmbedCall(app, EMBED_ACTIONS.SAVE_REPORT, {});
    expect(res.ok).toBe(false);
    expect(res.error).toContain("write exploded");
    errSpy.mockRestore();
  });
});
