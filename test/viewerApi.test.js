import { describe, it, expect, jest } from "@jest/globals";
import {
  openFullscreenViewer,
  getStyleProperties,
  setEmbedLoadingHtml,
  rerenderEmbed,
} from "../lib/api/viewerApi.js";

function makeApp(overrides = {}) {
  return {
    openEmbed: jest.fn(async () => {}),
    navigate: jest.fn(async () => {}),
    context: {
      pluginUUID: "plug-9",
      getStyleProperties: jest.fn(async () => "--x:1"),
      setEmbedHTML: jest.fn(),
      renderEmbed: jest.fn(async () => {}),
    },
    ...overrides,
  };
}

describe("openFullscreenViewer — Happy Path", () => {
  it("opens the embed and navigates to the plugin page", async () => {
    const app = makeApp();
    await openFullscreenViewer(app);
    expect(app.openEmbed).toHaveBeenCalledTimes(1);
    expect(app.navigate).toHaveBeenCalledWith("https://www.amplenote.com/notes/plugins/plug-9");
  });

  it("skips navigation when no plugin UUID is available", async () => {
    const app = makeApp({ context: {} });
    await openFullscreenViewer(app);
    expect(app.navigate).not.toHaveBeenCalled();
  });
});

describe("openFullscreenViewer — Error Handling", () => {
  it("swallows navigation failures (viewer still opens)", async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const app = makeApp({ navigate: jest.fn(async () => { throw new Error("nav down"); }) });
    await expect(openFullscreenViewer(app)).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});

describe("getStyleProperties — Happy Path / Edge Cases", () => {
  it("returns host style properties when available", async () => {
    await expect(getStyleProperties(makeApp())).resolves.toBe("--x:1");
  });

  it("returns empty string when the host function is missing", async () => {
    await expect(getStyleProperties(makeApp({ context: {} }))).resolves.toBe("");
    await expect(getStyleProperties(makeApp({ context: undefined }))).resolves.toBe("");
  });

  it("returns empty string when the host function throws", async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const app = makeApp({ context: { getStyleProperties: jest.fn(async () => { throw new Error("boom"); }) } });
    await expect(getStyleProperties(app)).resolves.toBe("");
    warn.mockRestore();
  });
});

describe("setEmbedLoadingHtml / rerenderEmbed — Edge Cases", () => {
  it("no-ops safely when context helpers are unavailable", async () => {
    const app = makeApp({ context: {} });
    expect(() => setEmbedLoadingHtml(app, "<p>x</p>")).not.toThrow();
    await expect(rerenderEmbed(app)).resolves.toBeUndefined();
  });

  it("forwards loading HTML and rerender calls to the host context", async () => {
    const app = makeApp();
    setEmbedLoadingHtml(app, "<p>loading</p>");
    expect(app.context.setEmbedHTML).toHaveBeenCalledWith("<p>loading</p>");
    await rerenderEmbed(app);
    expect(app.context.renderEmbed).toHaveBeenCalledTimes(1);
  });
});
