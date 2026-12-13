/**
 * @file notesApi.js
 * @description Thin wrappers around the note-related `app.*` calls for YTD Wrapper.
 * This, settingsApi.js, and viewerApi.js are the only lib modules besides the entry point that may touch `app`.
 */

import { MAX_IMAGE_BYTES, VAULT_GROUP } from "../constants/defaults.js";

/**
 * Fetches note handles for the given tags, or every vault note when no tags are given.
 * Results are deduplicated by UUID: a note carrying more than one of the selected
 * tags is returned once per tag by `filterNotes`, and counting it once per tag would
 * inflate every downstream statistic.
 * @param {object} app - Amplenote API object.
 * @param {string[]} tagsArray - Tags to filter by.
 * @returns {Promise<object[]>} - De-duplicated note handles.
 */
export async function fetchNoteHandles(app, tagsArray) {
  if (tagsArray.length > 0) {
    // Promise.all preserves input order; the Map dedupes multi-tag repeats.
    const perTagResults = await Promise.all(
      tagsArray.map(tag => app.filterNotes({ tag, group: VAULT_GROUP }))
    );
    const byUuid = new Map();
    for (const handle of perTagResults.flat()) {
      if (handle && handle.uuid && !byUuid.has(handle.uuid)) byUuid.set(handle.uuid, handle);
    }
    return [...byUuid.values()];
  }
  return app.filterNotes({ group: VAULT_GROUP });
}

/**
 * Gets all tasks (including done) for a note.
 * @param {object} app - Amplenote API object.
 * @param {string} uuid - Target note UUID.
 * @returns {Promise<object[]>}
 */
export async function getNoteTasks(app, uuid) {
  return app.getNoteTasks({ uuid }, { includeDone: true });
}

/**
 * Gets the markdown content of a note. Hosts may return null for a note that was
 * deleted mid-scan; coerce to "" so a single missing note never throws and zeroes
 * only itself.
 * @param {object} app - Amplenote API object.
 * @param {string} uuid - Target note UUID.
 * @returns {Promise<string>}
 */
export async function getNoteContent(app, uuid) {
  const content = await app.getNoteContent({ uuid });
  return content ?? "";
}

/**
 * Creates a new note with the given name and tags.
 * @param {object} app - Amplenote API object.
 * @param {string} name - Note title.
 * @param {string[]} tags - Tags to apply.
 * @returns {Promise<string>} - UUID of the new note.
 */
export async function createReportNote(app, name, tags) {
  return app.createNote(name, tags);
}

/**
 * Replaces the content of an existing note.
 * @param {object} app - Amplenote API object.
 * @param {string} uuid - Target note UUID.
 * @param {string} content - Markdown content.
 * @returns {Promise<void>}
 */
export async function writeReportContent(app, uuid, content) {
  return app.replaceNoteContent({ uuid }, content);
}

/**
 * Best-effort deletion used to clean up a report note whose content write failed,
 * so a failed save never leaves an empty/orphan note behind. No-op when the host
 * does not expose a delete API.
 * @param {object} app - Amplenote API object.
 * @param {string} uuid - Note to delete.
 * @returns {Promise<void>}
 */
export async function deleteReportNote(app, uuid) {
  if (typeof app.deleteNote === "function") {
    await app.deleteNote({ uuid });
  } else if (typeof app.trashNote === "function") {
    await app.trashNote({ uuid });
  }
}

/**
 * Navigates the client to the given note.
 * @param {object} app - Amplenote API object.
 * @param {string} uuid - Target note UUID.
 * @returns {Promise<void>}
 */
export async function openNote(app, uuid) {
  return app.navigate(`https://www.amplenote.com/notes/${uuid}`);
}

/**
 * Attaches a locally rendered image (data URL) to a note and returns its URL.
 * Validated and size-capped; returns null when attachment is unavailable so
 * callers can fall back to a text-only note. Only invoked on explicit user
 * action from the viewer (the download path never calls this).
 * @param {object} app - Amplenote API object.
 * @param {string} uuid - Target note UUID.
 * @param {string} dataUrl - `data:image/...` URL rendered on-device.
 * @returns {Promise<string|null>} - Permanent image URL, or null.
 */
export async function attachImageToNote(app, uuid, dataUrl) {
  if (!dataUrl || typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) {
    return null;
  }
  const comma = dataUrl.indexOf(",");
  const base64 = comma >= 0 ? dataUrl.slice(comma + 1) : "";
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  const byteLength = Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
  if (byteLength > MAX_IMAGE_BYTES) {
    console.warn("[YTDWrapped] Poster image exceeds 10MB limit; skipping embed.");
    return null;
  }

  let note = null;
  if (typeof app.findNote === "function") {
    note = await app.findNote({ uuid });
  }
  if (note && typeof note.attachMedia === "function") {
    return note.attachMedia(dataUrl);
  }
  if (typeof app.attachNoteMedia === "function") {
    return app.attachNoteMedia({ uuid }, dataUrl);
  }
  return null;
}
