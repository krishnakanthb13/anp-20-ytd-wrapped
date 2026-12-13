import { describe, it, expect, jest } from "@jest/globals";
import { launchYtdViewer } from "../lib/features/launcher.js";

function makeApp(overrides = {}) {
  return {
    openEmbed: jest.fn(async () => {}),
    navigate: jest.fn(async () => {}),
    alert: jest.fn(),
    context: { pluginUUID: "plug-5" },
    ...overrides,
  };
}

describe("launchYtdViewer — Happy Path", () => {
  it("opens the full-screen viewer and navigates to the plugin page", async () => {
    const app = makeApp();
    await launchYtdViewer(app);
    expect(app.openEmbed).toHaveBeenCalledTimes(1);
    expect(app.navigate).toHaveBeenCalledWith("https://www.amplenote.com/notes/plugins/plug-5");
    expect(app.alert).not.toHaveBeenCalled();
  });
});

describe("launchYtdViewer — Error Handling", () => {
  it("alerts the user instead of throwing when the viewer cannot open", async () => {
    const errSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const app = makeApp({ openEmbed: jest.fn(async () => { throw new Error("embed down"); }) });
    await expect(launchYtdViewer(app)).resolves.toBeUndefined();
    expect(app.alert).toHaveBeenCalledWith(expect.stringContaining("Could not open the year-end viewer"));
    errSpy.mockRestore();
  });
});
