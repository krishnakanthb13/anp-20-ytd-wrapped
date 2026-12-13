import { describe, it, expect, jest } from "@jest/globals";
import { analyzeWordFrequency } from "../lib/features/wordFrequency.js";

function makeApp(overrides = {}) {
  return {
    context: { pluginUUID: "plug-77" },
    getNoteContent: jest.fn(async () => "planning pages planning"),
    ...overrides,
  };
}

describe("analyzeWordFrequency — Happy Path (precomputed counter)", () => {
  it("does not refetch note content when a counter is supplied", async () => {
    const app = makeApp({ getNoteContent: jest.fn(async () => { throw new Error("must not fetch"); }) });
    const wordCounter = Object.assign(Object.create(null), { planning: 3, pages: 1 });
    const section = await analyzeWordFrequency(["u1"], app, {
      topWordsToShow: 2, year: 2024, topWords: 2, tagNames: "", wordCounter,
    });
    expect(app.getNoteContent).not.toHaveBeenCalled();
    expect(section).toContain("| planning | 3 |");
    expect(section).toContain("| pages | 1 |");
    expect(section).toContain("Total unique words found: 2.");
    expect(section).toContain("https://www.amplenote.com/account/plugins/plug-77");
  });
});

describe("analyzeWordFrequency — Happy Path (fetching fallback)", () => {
  it("fetches each note once and applies the default exclusion set", async () => {
    const app = makeApp({
      getNoteContent: jest.fn(async ({ uuid }) => (uuid === "u1" ? "planning the cyclecolor pages" : "pages planning")),
    });
    const section = await analyzeWordFrequency(["u1", "u2"], app, {
      topWordsToShow: 5, year: 2024, topWords: 5, tagNames: "journal",
    });
    expect(app.getNoteContent).toHaveBeenCalledTimes(2);
    expect(section).toContain("| planning | 2 |");
    expect(section).toContain("| pages | 2 |");
    expect(section).not.toContain("cyclecolor");
    expect(section).toContain("**Tags:** [journal]");
  });
});

describe("analyzeWordFrequency — Error Handling", () => {
  it("logs per-note fetch failures and still returns a section", async () => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const app = makeApp({
      getNoteContent: jest.fn(async () => { throw new Error("fetch down"); }),
    });
    const section = await analyzeWordFrequency(["u1"], app, {
      topWordsToShow: 5, year: 2024, topWords: 5, tagNames: "",
    });
    expect(section).toContain("Word Frequency Analysis");
    expect(section).toContain("Total unique words found: 0.");
    expect(errSpy).toHaveBeenCalled();
    errSpy.mockRestore();
  });

  it("honors a caller-supplied exclude set in the fetching fallback", async () => {
    const app = makeApp({ getNoteContent: jest.fn(async () => "secretword planning") });
    const section = await analyzeWordFrequency(["u1"], app, {
      topWordsToShow: 5, year: 2024, topWords: 5, tagNames: "", excludeSet: new Set(["secretword"]),
    });
    expect(section).not.toContain("secretword");
    expect(section).toContain("| planning | 1 |");
  });
});
