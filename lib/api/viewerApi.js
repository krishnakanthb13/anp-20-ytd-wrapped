/**
 * @file viewerApi.js
 * @description Embed/viewer `app.*` wrappers for YTD Wrapper. Like the other api/
 * modules, this is a place besides the entry point that may touch `app`.
 * Everything here is local to the Amplenote client — no network calls.
 */

/**
 * Opens the full-screen embed section and navigates to this plugin's page,
 * matching the fullscreen launch pattern used by sibling dashboard plugins.
 * @param {object} app - Amplenote API object.
 * @returns {Promise<void>}
 */
export async function openFullscreenViewer(app) {
  await app.openEmbed();
  if (app.context && app.context.pluginUUID) {
    try {
      await app.navigate("https://www.amplenote.com/notes/plugins/" + app.context.pluginUUID);
    } catch (navErr) {
      console.warn("[YTDWrapped] Optional navigation warning:", navErr);
    }
  }
}

/**
 * Gets the host theme CSS custom properties for the embed, or "" when unavailable.
 * @param {object} app - Amplenote API object.
 * @returns {Promise<string>}
 */
export async function getStyleProperties(app) {
  try {
    if (app.context && typeof app.context.getStyleProperties === "function") {
      return (await app.context.getStyleProperties()) || "";
    }
  } catch (err) {
    console.warn("[YTDWrapped] getStyleProperties unavailable:", err);
  }
  return "";
}

/**
 * Shows a loading placeholder in the embed while data is collected.
 * @param {object} app - Amplenote API object.
 * @param {string} html - Placeholder HTML.
 */
export function setEmbedLoadingHtml(app, html) {
  if (app.context && typeof app.context.setEmbedHTML === "function") {
    app.context.setEmbedHTML(html);
  }
}

/**
 * Re-renders the current embed (used after settings are applied in the viewer).
 * @param {object} app - Amplenote API object.
 * @returns {Promise<void>}
 */
export async function rerenderEmbed(app) {
  if (app.context && typeof app.context.renderEmbed === "function") {
    await app.context.renderEmbed();
  }
}
