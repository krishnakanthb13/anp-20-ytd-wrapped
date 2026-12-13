import { describe, it, expect, jest } from "@jest/globals";
import { handleRenderEmbed } from "../lib/features/renderEmbed.js";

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
    filterNotes: jest.fn(async () => [
      { name: "Note", uuid: "u1", created: "2024-01-01T09:00:00", updated: "2024-01-01T09:00:00", tags: [] },
    ]),
    getNoteContent: jest.fn(async () => "alpha beta gamma"),
    getNoteTasks: jest.fn(async () => []),
    ...overrides,
  };
}

describe("handleRenderEmbed — Happy Path", () => {
  it("shows a loading placeholder, then returns the dashboard HTML", async () => {
    const app = makeApp();
    const html = await handleRenderEmbed(app);
    expect(app.context.setEmbedHTML).toHaveBeenCalledWith(expect.stringContaining("Analyzing your year locally"));
    expect(html).toContain("Your 2024 in Words");
    expect(html).toContain('id="scroller"');
  });
});

describe("handleRenderEmbed — Error Handling", () => {
  it("returns an escaped error page when data collection fails", async () => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const app = makeApp({
      filterNotes: jest.fn(async () => { throw new Error("boom <b>bad</b>"); }),
    });
    const html = await handleRenderEmbed(app);
    expect(html).toContain("Could not build your year in words");
    expect(html).toContain("&lt;b&gt;bad&lt;/b&gt;");
    expect(html).not.toContain("<b>bad</b>");
    errSpy.mockRestore();
  });
});
