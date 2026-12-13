/**
 * @file dateUtils.js
 * @description Pure date helpers for YTD Wrapper note filtering and report naming.
 */

/**
 * Gets the 1-based month number from a date string.
 * @param {string} dateStr - Date string.
 * @returns {number} - Month number from 1 (January) to 12 (December).
 */
export const getMonth = (dateStr) => new Date(dateStr).getMonth() + 1;

/**
 * Keeps only the notes created in the given year.
 * @param {object[]} noteHandles - Note handles with a `created` field.
 * @param {number} year - Year to keep.
 * @returns {object[]}
 */
export function filterByCreatedYear(noteHandles, year) {
  return noteHandles.filter(item => {
    const createdYear = new Date(item.created).getFullYear();
    return createdYear === year;
  });
}

/**
 * Maps note handles to their UUIDs.
 * @param {object[]} noteHandles - Note handles with a `uuid` field.
 * @returns {string[]}
 */
export function toUUIDs(noteHandles) {
  return noteHandles.map(item => item.uuid);
}

/**
 * Builds the report note name from the current date and time, e.g. `240229_123456 YTD Wrapper`.
 * @param {Date} [now] - Date to derive the timestamp from.
 * @returns {string}
 */
export function buildReportNoteName(now = new Date()) {
  const YYMMDD = now.toISOString().slice(2, 10).replace(/-/g, '');
  const HHMMSS = now.toTimeString().slice(0, 8).replace(/:/g, '');
  return `${YYMMDD}_${HHMMSS} YTD Wrapper`;
}
