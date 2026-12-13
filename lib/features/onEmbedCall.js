/**
 * @file onEmbedCall.js
 * @description Bridge between the sandboxed viewer iframe and the host plugin.
 * The iframe can only reach the host through these validated actions; it never
 * touches `app.*` directly, and no data leaves the device.
 */

import { openNote } from "../api/notesApi.js";
import { getExistingSettings, promptForViewerSettings, saveSettings } from "../api/settingsApi.js";
import { rerenderEmbed } from "../api/viewerApi.js";
import { EMBED_ACTIONS } from "../constants/defaults.js";
import { runYtdWrapped } from "./ytdReport.js";
import { resolveViewerSettings } from "./viewerSettings.js";

// Note IDs reach a URL host-side; restrict to a safe id charset so an arbitrary
// iframe payload can never inject path/query fragments into the navigation URL.
const NOTE_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

/**
 * @param {object} app - Amplenote API object.
 * @param {string} action - Action name sent by the embed.
 * @param {object} [payload] - Action payload from the embed.
 * @returns {Promise<{ok: boolean, cancelled?: boolean, error?: string, noteUUID?: string, noteName?: string, imageEmbedded?: boolean}>}
 */
export async function handleEmbedCall(app, action, payload = {}) {
  try {
    switch (action) {
      case EMBED_ACTIONS.OPEN_SETTINGS_PROMPT: {
        const existing = await getExistingSettings(app);
        const prompted = await promptForViewerSettings(app, existing);
        if (!prompted) {
          return { ok: true, cancelled: true };
        }
        if (!Number.isFinite(prompted.zYear) || prompted.zYear < 1900 || prompted.zYear > 2100) {
          return { ok: false, error: "Year must be a number between 1900 and 2100. Settings unchanged." };
        }
        const settings = await resolveViewerSettings(app, prompted);
        await saveSettings(app, {
          zYear: prompted.zYear,
          topWords: settings.topWords,
          tagNames: settings.tagNames,
          excludeWords: settings.excludeWordsStr,
        });
        await rerenderEmbed(app);
        return { ok: true };
      }

      case EMBED_ACTIONS.SAVE_REPORT: {
        const settings = await resolveViewerSettings(app);
        const imageDataUrl = typeof payload.imageDataUrl === "string" ? payload.imageDataUrl : undefined;
        const { noteUUID, noteName, imageEmbedded } = await runYtdWrapped(app, {
          zYear: settings.year,
          topWords: settings.topWords,
          tagNames: settings.tagNames,
          excludeWords: settings.excludeWordsStr,
          imageDataUrl,
        });
        return { ok: true, noteUUID, noteName, imageEmbedded: !!imageEmbedded };
      }

      case EMBED_ACTIONS.OPEN_NOTE: {
        const uuid = payload.noteUUID || payload.uuid;
        if (!uuid || typeof uuid !== "string" || !NOTE_ID_PATTERN.test(uuid)) {
          return { ok: false, error: "Missing or invalid note UUID." };
        }
        await openNote(app, uuid);
        return { ok: true };
      }

      default:
        return { ok: false, error: `Unknown action: ${String(action)}` };
    }
  } catch (error) {
    console.error(`[YTDWrapped] onEmbedCall (${action}) error:`, error);
    return { ok: false, error: error && error.message ? error.message : String(error) };
  }
}
