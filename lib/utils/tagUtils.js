/**
 * @file tagUtils.js
 * @description Pure tag-string parsing shared by the viewer settings resolver and
 * the markdown report path so both interpret the setting identically.
 */

/**
 * Parses a comma-separated tag setting into a clean, order-preserving array.
 * Empty entries are dropped, matching the native tag-picker behavior.
 * @param {string} tagNames - Raw comma-separated tag setting.
 * @returns {string[]}
 */
export function parseTags(tagNames) {
  return String(tagNames ?? "")
    .split(",")
    .map(tag => tag.trim())
    .filter(Boolean);
}
