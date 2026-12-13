/**
 * @file ytd-wrapped.js
 * @description Amplenote Plugin: YTD Wrapped (anp-20-ytd-wrapped)
 * Opens a full-screen, fully local year-end viewer: word cloud, writing
 * stats, monthly rhythm/themes, and superlatives for the chosen year/tags,
 * with settings changeable inside the viewer and an optional markdown
 * report note. Nothing leaves the device.
 */

import { handleEmbedCall, handleRenderEmbed, launchYtdViewer } from "./lib/features/index.js";

const plugin = {
  // Opens the full-screen viewer (see launchYtdViewer in lib/features/launcher.js).
  appOption: launchYtdViewer,

  /**
   * Renders the full-screen viewer embed: loading placeholder, then the dashboard HTML.
   * @param {object} app - Amplenote API object.
   * @param {...*} args - Additional host arguments, forwarded to the render handler.
   * @returns {Promise<string>} - Viewer HTML document for the embed iframe.
   */
  async renderEmbed(app, ...args) {
    return handleRenderEmbed(app, ...args);
  },

  /**
   * Handles validated actions sent by the sandboxed viewer iframe (settings prompt, save report, open note).
   * @param {object} app - Amplenote API object.
   * @param {string} actionName - Action name from EMBED_ACTIONS (openSettingsPrompt | saveReport | openNote).
   * @param {object} [payload] - Action payload (e.g. noteUUID for openNote, imageDataUrl for saveReport).
   * @returns {Promise<{ok: boolean, cancelled?: boolean, error?: string, noteUUID?: string, noteName?: string, imageEmbedded?: boolean}>} - Bridge result object.
   */
  async onEmbedCall(app, actionName, payload) {
    return handleEmbedCall(app, actionName, payload);
  },
};

export default plugin;
