import { describe, it, expect, jest } from "@jest/globals";
import {
  getExistingSettings,
  promptForViewerSettings,
  saveSettings,
  alert,
  getPluginSettingsUrl,
} from "../lib/api/settingsApi.js";

function makeApp(overrides = {}) {
  return {
    settings: { YTD_Year: 2024, Top_Number_of_Words: 25, TagS: "journal", Exclude_Words: "foo" },
    prompt: jest.fn(),
    setSetting: jest.fn(),
    alert: jest.fn(),
    context: { pluginUUID: "plug-123" },
    ...overrides,
  };
}

describe("getExistingSettings — Happy Path", () => {
  it("reads all four setting keys", async () => {
    const existing = await getExistingSettings(makeApp());
    expect(existing).toEqual({
      existingYear: 2024,
      existingTopWords: 25,
      existingTags: "journal",
      existingExcludeWords: "foo",
    });
  });
});

describe("promptForViewerSettings — Happy Path", () => {
  it("parses string answers into numbers and passes them through", async () => {
    const app = makeApp({ prompt: jest.fn(async () => ["2023", "travel", "10", "alpha\nbeta"]) });
    const result = await promptForViewerSettings(app, {
      existingYear: 2024, existingTopWords: 25, existingTags: "journal", existingExcludeWords: "foo",
    });
    expect(result).toEqual({ zYear: 2023, tagNames: "travel", topWords: 10, excludeWords: "alpha\nbeta" });
  });

  it("uses input types string/tags/string/text with the tags limit", async () => {
    const app = makeApp({ prompt: jest.fn(async () => ["2024", "", "5", ""]) });
    await promptForViewerSettings(app, { existingYear: 2024, existingTopWords: 25, existingTags: "", existingExcludeWords: "" });
    const inputs = app.prompt.mock.calls[0][1].inputs;
    expect(inputs.map(i => i.type)).toEqual(["string", "tags", "string", "text"]);
    expect(inputs[1].limit).toBe(10);
  });
});

describe("promptForViewerSettings — Regression", () => {
  it("returns null when the user cancels instead of throwing on destructure", async () => {
    const app = makeApp({ prompt: jest.fn(async () => null) });
    await expect(
      promptForViewerSettings(app, { existingYear: 2024, existingTopWords: 25, existingTags: "", existingExcludeWords: "" })
    ).resolves.toBeNull();
  });
});

describe("saveSettings — Happy Path", () => {
  it("persists year, top words, tags, and exclude words", async () => {
    const app = makeApp();
    await saveSettings(app, { zYear: 2023, topWords: 10, tagNames: "travel", excludeWords: "alpha" });
    expect(app.setSetting.mock.calls).toEqual([
      ["YTD_Year", 2023],
      ["Top_Number_of_Words", 10],
      ["TagS", "travel"],
      ["Exclude_Words", "alpha"],
    ]);
  });

  it("skips the exclude-words write when undefined is passed", async () => {
    const app = makeApp();
    await saveSettings(app, { zYear: 2023, topWords: 10, tagNames: "" });
    expect(app.setSetting.mock.calls.map(c => c[0])).toEqual(["YTD_Year", "Top_Number_of_Words", "TagS"]);
  });
});

describe("alert / getPluginSettingsUrl — Happy Path", () => {
  it("forwards the message to app.alert", () => {
    const app = makeApp();
    alert(app, "hello");
    expect(app.alert).toHaveBeenCalledWith("hello");
  });

  it("builds the settings URL from the plugin UUID", () => {
    expect(getPluginSettingsUrl(makeApp())).toBe("https://www.amplenote.com/account/plugins/plug-1".replace("plug-1", "plug-123"));
  });

  it("does not throw when app.context is absent", () => {
    const app = makeApp({ context: undefined });
    expect(() => getPluginSettingsUrl(app)).not.toThrow();
    expect(getPluginSettingsUrl(app)).toContain("https://www.amplenote.com/account/plugins/");
  });
});
