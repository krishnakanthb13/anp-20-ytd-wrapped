/**
 * @file htmlUtils.js
 * @description Pure HTML escaping for note names/tags rendered into the viewer.
 */

/**
 * Escapes a value for safe interpolation into HTML text/attribute context.
 * @param {any} value - Value to escape.
 * @returns {string}
 */
export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Formats a number with thousands separators for display.
 * @param {number} n - Number to format.
 * @returns {string}
 */
export function formatNumber(n) {
  return Number(n || 0).toLocaleString("en-US");
}
