/**
 * @file launcher.js
 * @description appOption entry point: opens the full-screen year-end viewer.
 * Settings are changed inside the viewer, so there is no upfront prompt.
 */

import { alert } from "../api/settingsApi.js";
import { openFullscreenViewer } from "../api/viewerApi.js";

/**
 * @param {object} app - Amplenote API object.
 * @returns {Promise<void>}
 */
export async function launchYtdViewer(app) {
  try {
    await openFullscreenViewer(app);
  } catch (error) {
    console.error("[YTDWrapped] Could not open viewer:", error);
    alert(app, `Could not open the year-end viewer: ${error.message}`);
  }
}
