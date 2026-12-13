/**
 * @file dateUtils.js
 * @description Pure date helpers for YTD Wrapper note filtering, day bucketing,
 * and report naming. All calendar math is expressed in the user's local timezone;
 * day-label arithmetic (streaks, dry spells) is done on abstract UTC day indexes so
 * DST transitions never add or drop a day.
 */

/**
 * Gets the local-time year of a date-like value, or NaN when invalid.
 * @param {string|number|Date} value - Date-like value.
 * @returns {number}
 */
export function localYear(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? NaN : d.getFullYear();
}

/**
 * Formats a date-like value as a local `YYYY-MM-DD` day key, or "" when invalid.
 * Using the local calendar (not the raw stored string) keeps day buckets aligned
 * with the local-year filter used for note inclusion.
 * @param {string|number|Date} value - Date-like value.
 * @returns {string}
 */
export function localDayKey(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * Converts a `YYYY-MM-DD` day key to an integer day index (UTC midnight of the
 * calendar date), so consecutive calendar days differ by exactly 1.
 * @param {string} day - Day key.
 * @returns {number}
 */
export function dayKeyToIndex(day) {
  const [y, m, d] = String(day).split("-").map(Number);
  if (!y || !m || !d) return NaN;
  return Date.UTC(y, m - 1, d) / 86400000;
}

/**
 * Whole-day difference between two date-like values (b - a), using local calendar
 * dates so DST does not produce fractional days. Returns null when either is invalid.
 * @param {string|number|Date} from - Start value.
 * @param {string|number|Date} to - End value.
 * @returns {number|null}
 */
export function dayDiff(from, to) {
  const a = new Date(from);
  const b = new Date(to);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;
  const aIdx = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const bIdx = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return (bIdx - aIdx) / 86400000;
}

/**
 * Keeps only the notes created in the given local year.
 * @param {object[]} noteHandles - Note handles with a `created` field.
 * @param {number} year - Year to keep.
 * @returns {object[]}
 */
export function filterByCreatedYear(noteHandles, year) {
  return noteHandles.filter(item => localYear(item.created) === year);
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
 * Builds the report note name from the current local date and time,
 * e.g. `240229_123456 YTD Wrapper`. Both halves come from the same local clock.
 * @param {Date} [now] - Date to derive the timestamp from.
 * @returns {string}
 */
export function buildReportNoteName(now = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = `${String(now.getFullYear()).slice(2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const hms = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `${ymd}_${hms} YTD Wrapper`;
}
