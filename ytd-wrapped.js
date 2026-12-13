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
  appOption: launchYtdViewer,

  async renderEmbed(app, ...args) {
    return handleRenderEmbed(app, ...args);
  },

  async onEmbedCall(app, actionName, payload) {
    return handleEmbedCall(app, actionName, payload);
  },
};

export default plugin;
