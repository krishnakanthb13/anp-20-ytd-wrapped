/**
 * @file viewerSettings.js
 * @description Resolves effective viewer settings (stored settings + optional
 * overrides from the settings prompt) with sane fallbacks.
 */

import { getExistingSettings } from "../api/settingsApi.js";
import { DEFAULT_TOP_WORDS, MAX_TOP_WORDS_SETTING } from "../constants/defaults.js";
import { EXCLUSION_WORDS } from "../constants/fillerWords.js";
import { parseExcludeWords } from "../utils/wordUtils.js";

/**
 * @param {object} app - Amplenote API object.
 * @param {{year?: any, topWords?: any, tagNames?: any, excludeWords?: any}} [overrides]
 * @returns {Promise<{year: number, topWords: number, tagNames: string, tagsArray: string[], excludeWordsStr: string, excludeSet: Set<string>}>}
 */
export async function resolveViewerSettings(app, overrides = {}) {
  const existing = await getExistingSettings(app);

  let year = parseInt(overrides.year ?? existing.existingYear, 10);
  if (!Number.isFinite(year) || year < 1900 || year > 2100) {
    year = new Date().getFullYear();
  }

  let topWords = parseInt(overrides.topWords ?? existing.existingTopWords, 10);
  if (!Number.isFinite(topWords) || topWords < 1) {
    topWords = DEFAULT_TOP_WORDS;
  }
  topWords = Math.min(topWords, MAX_TOP_WORDS_SETTING);

  const tagNames = String(overrides.tagNames ?? existing.existingTags ?? "");
  const excludeWordsStr = String(overrides.excludeWords ?? existing.existingExcludeWords ?? "");

  const tagsArray = tagNames
    ? tagNames.split(',').map(tag => tag.trim()).filter(Boolean)
    : [];

  const excludeSet = new Set([...EXCLUSION_WORDS, ...parseExcludeWords(excludeWordsStr)]);

  return { year, topWords, tagNames, tagsArray, excludeWordsStr, excludeSet };
}
