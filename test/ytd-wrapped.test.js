import { describe, it, expect, jest } from "@jest/globals";
import plugin from "../ytd-wrapped.js";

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
    openEmbed: jest.fn(async () => {}),
    navigate: jest.fn(async () => {}),
    alert: jest.fn(),
    filterNotes: jest.fn(async () => [
      { name: "Note", uuid: "u1", created: "2024-01-01T09:00:00", updated: "2024-01-01T09:00:00", tags: [] },
    ]),
    getNoteContent: jest.fn(async () => "alpha beta"),
    getNoteTasks: jest.fn(async () => []),
    ...overrides,
  };
}

describe("plugin entry — Happy Path", () => {
  it("exposes appOption, renderEmbed, and onEmbedCall functions", () => {
    expect(typeof plugin.appOption).toBe("function");
    expect(typeof plugin.renderEmbed).toBe("function");
    expect(typeof plugin.onEmbedCall).toBe("function");
  });

  it("appOption opens the full-screen viewer", async () => {
    const app = makeApp();
    await plugin.appOption(app);
    expect(app.openEmbed).toHaveBeenCalledTimes(1);
  });

  it("renderEmbed returns viewer HTML for valid data", async () => {
    const html = await plugin.renderEmbed(makeApp());
    expect(html).toContain("Your 2024 in Words");
  });

  it("onEmbedCall rejects unknown actions instead of throwing", async () => {
    const res = await plugin.onEmbedCall(makeApp(), "bogus", {});
    expect(res.ok).toBe(false);
  });
});
