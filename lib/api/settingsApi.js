/**
 * @file settingsApi.js
 * @description Thin wrappers around the settings/prompt `app.*` calls for YTD Wrapper.
 * This, notesApi.js, and viewerApi.js are the only lib modules besides the entry point that may touch `app`.
 */

import {
  DEFAULT_TOP_WORDS,
  PROMPT_LABEL_EXCLUDE_WORDS,
  PROMPT_LABEL_TAGS,
  PROMPT_LABEL_TOP_WORDS,
  PROMPT_LABEL_YEAR,
  PROMPT_PLACEHOLDER_EXCLUDE_WORDS,
  PROMPT_TITLE,
  SETTING_KEYS,
  TAG_INPUT_LIMIT,
} from "../constants/defaults.js";

/**
 * Reads the existing plugin settings.
 * @param {object} app - Amplenote API object.
 * @returns {Promise<{existingYear: any, existingTopWords: any, existingTags: any, existingExcludeWords: any}>}
 */
export async function getExistingSettings(app) {
  const existingYear = await app.settings[SETTING_KEYS.YEAR];
  const existingTopWords = await app.settings[SETTING_KEYS.TOP_WORDS];
  const existingTags = await app.settings[SETTING_KEYS.TAGS];
  const existingExcludeWords = await app.settings[SETTING_KEYS.EXCLUDE_WORDS];
  return { existingYear, existingTopWords, existingTags, existingExcludeWords };
}

/**
 * Prompts for viewer settings in Amplenote's native prompt dialog: year and
 * tags (native tag picker), top words, and excluded words as a paragraph.
 * @param {object} app - Amplenote API object.
 * @param {{existingYear: any, existingTopWords: any, existingTags: any, existingExcludeWords: any}} existing - Current settings.
 * @returns {Promise<{zYear: number, tagNames: string, topWords: number, excludeWords: string}|null>} - Null when cancelled.
 */
export async function promptForViewerSettings(app, { existingYear, existingTopWords, existingTags, existingExcludeWords }) {
  const currentYear = new Date().getFullYear();

  const result = await app.prompt(PROMPT_TITLE, {
    inputs: [
      { label: PROMPT_LABEL_YEAR, type: "string", value: existingYear || currentYear },
      { label: PROMPT_LABEL_TAGS, type: "tags", limit: TAG_INPUT_LIMIT, value: existingTags || "" },
      { label: PROMPT_LABEL_TOP_WORDS, type: "string", value: existingTopWords || DEFAULT_TOP_WORDS },
      { label: PROMPT_LABEL_EXCLUDE_WORDS, type: "text", placeholder: PROMPT_PLACEHOLDER_EXCLUDE_WORDS, value: existingExcludeWords || "" },
    ],
  });

  if (!result) return null;

  const [zYear, tagNames, topWords, excludeWords] = result;
  return {
    zYear: parseInt(zYear, 10),
    tagNames,
    topWords: parseInt(topWords, 10),
    excludeWords: excludeWords || "",
  };
}

/**
 * Persists the report parameters chosen by the user.
 * @param {object} app - Amplenote API object.
 * @param {{zYear: number, topWords: number, tagNames: string, excludeWords?: string}} params
 * @returns {Promise<void>}
 */
export async function saveSettings(app, { zYear, topWords, tagNames, excludeWords }) {
  await app.setSetting(SETTING_KEYS.YEAR, zYear);
  await app.setSetting(SETTING_KEYS.TOP_WORDS, topWords);
  await app.setSetting(SETTING_KEYS.TAGS, tagNames || "");
  if (excludeWords !== undefined) {
    await app.setSetting(SETTING_KEYS.EXCLUDE_WORDS, excludeWords || "");
  }
}

/**
 * Shows a message to the user. Not awaited by callers, matching the original calls.
 * @param {object} app - Amplenote API object.
 * @param {string} message - Message body.
 */
export function alert(app, message) {
  app.alert(message);
}

/**
 * Builds the URL of this plugin's settings page.
 * @param {object} app - Amplenote API object.
 * @returns {string}
 */
export function getPluginSettingsUrl(app) {
  return `https://www.amplenote.com/account/plugins/${app.context?.pluginUUID}`;
}
