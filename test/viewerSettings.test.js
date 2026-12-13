import { describe, it, expect } from "@jest/globals";
import { resolveViewerSettings } from "../lib/features/viewerSettings.js";

function makeApp(settings = {}) {
  return {
    settings: {
      YTD_Year: 2024,
      Top_Number_of_Words: 25,
      TagS: "journal, travel",
      Exclude_Words: "secretword",
      ...settings,
    },
  };
}

describe("resolveViewerSettings — Happy Path", () => {
  it("resolves stored settings with parsed tags and merged excludes", async () => {
    const resolved = await resolveViewerSettings(makeApp());
    expect(resolved.year).toBe(2024);
    expect(resolved.topWords).toBe(25);
    expect(resolved.tagNames).toBe("journal, travel");
    expect(resolved.tagsArray).toEqual(["journal", "travel"]);
    expect(resolved.excludeSet.has("secretword")).toBe(true);
    expect(resolved.excludeSet.has("cyclecolor")).toBe(true);
    expect(resolved.excludeSet.has("the")).toBe(true);
  });

  it("lets overrides win over stored settings", async () => {
    const resolved = await resolveViewerSettings(makeApp(), { year: 2022, topWords: 10, tagNames: "work" });
    expect(resolved.year).toBe(2022);
    expect(resolved.topWords).toBe(10);
    expect(resolved.tagsArray).toEqual(["work"]);
  });
});

describe("resolveViewerSettings — Edge Cases", () => {
  it("falls back to the current year for invalid years", async () => {
    const resolved = await resolveViewerSettings(makeApp({ YTD_Year: "not-a-year" }));
    expect(resolved.year).toBe(new Date().getFullYear());
    const resolved2 = await resolveViewerSettings(makeApp({ YTD_Year: 1500 }));
    expect(resolved2.year).toBe(new Date().getFullYear());
  });

  it("falls back to the default top-words count when invalid or missing", async () => {
    expect((await resolveViewerSettings(makeApp({ Top_Number_of_Words: undefined }))).topWords).toBe(25);
    expect((await resolveViewerSettings(makeApp({ Top_Number_of_Words: 0 }))).topWords).toBe(25);
    expect((await resolveViewerSettings(makeApp({ Top_Number_of_Words: -3 }))).topWords).toBe(25);
  });

  it("clamps top words at the 10000 maximum", async () => {
    expect((await resolveViewerSettings(makeApp({ Top_Number_of_Words: 99999 }))).topWords).toBe(10000);
    expect((await resolveViewerSettings(makeApp({ Top_Number_of_Words: 8000 }))).topWords).toBe(8000);
  });

  it("produces an empty tags array for blank tags", async () => {
    const resolved = await resolveViewerSettings(makeApp({ TagS: "" }));
    expect(resolved.tagsArray).toEqual([]);
    expect(resolved.tagNames).toBe("");
  });
});
