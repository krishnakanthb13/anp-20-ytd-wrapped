/**
 * @file noteRecords.js
 * @description Single shared per-note fetch used by both the viewer payload
 * (`collectYearData`) and the markdown report (`collectYearStats`). Fetching tasks
 * and content here — once, with bounded concurrency — keeps the two aggregation
 * paths consistent and stops either from re-fetching what the other needs.
 * Calls `app` only via the api/ wrappers; no network calls.
 */

import { getNoteContent, getNoteTasks } from "../api/notesApi.js";
import { mapWithConcurrency } from "../utils/asyncUtils.js";
import { countWords, tokenizeForFrequency } from "../utils/wordUtils.js";

const FETCH_CONCURRENCY = 6;

/**
 * Fetches tasks and content for each note with bounded parallelism.
 * Individual task/content failures are isolated: the record is returned with an
 * empty list/content and a `*Failed` flag so callers can skip just that slice.
 * @param {object} app - Amplenote API object.
 * @param {object[]} handles - Note handles (`uuid`, `created`, …).
 * @param {Set<string>} excludeSet - Filler words for tokenization.
 * @returns {Promise<Array<{note: object, tasks: object[], tasksFailed: boolean, markdown: string, contentFailed: boolean, wordCount: number, tokens: string[]}>>}
 */
export async function fetchNoteRecords(app, handles, excludeSet) {
  return mapWithConcurrency(handles, FETCH_CONCURRENCY, async (note) => {
    const [tasksResult, contentResult] = await Promise.allSettled([
      getNoteTasks(app, note.uuid),
      getNoteContent(app, note.uuid),
    ]);

    let tasks = [];
    let tasksFailed = false;
    if (tasksResult.status === "fulfilled") {
      tasks = tasksResult.value || [];
    } else {
      tasksFailed = true;
      console.error(`Error getting tasks for note ${note.uuid}:`, tasksResult.reason);
    }

    let markdown = "";
    let contentFailed = false;
    if (contentResult.status === "fulfilled") {
      markdown = contentResult.value ?? "";
    } else {
      contentFailed = true;
      console.error(`Error getting content for note ${note.uuid}:`, contentResult.reason);
    }

    return {
      note,
      tasks,
      tasksFailed,
      markdown,
      contentFailed,
      wordCount: contentFailed ? 0 : countWords(markdown),
      tokens: contentFailed ? [] : tokenizeForFrequency(markdown, excludeSet),
    };
  });
}
