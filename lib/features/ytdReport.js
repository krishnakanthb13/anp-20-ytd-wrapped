/**
 * @file ytdReport.js
 * @description Builds the markdown report note from viewer-resolved params:
 * collects stats and word frequencies in a single pass, optionally embeds the
 * locally rendered poster image, then writes the note. Write failures
 * propagate to the caller instead of being swallowed.
 */

import {
  attachImageToNote,
  createReportNote,
  deleteReportNote,
  fetchNoteHandles,
  writeReportContent,
} from "../api/notesApi.js";
import { DEFAULT_TOP_WORDS, REPORT_TAG } from "../constants/defaults.js";
import { EXCLUSION_WORDS } from "../constants/fillerWords.js";
import { buildReportNoteName, filterByCreatedYear, toUUIDs } from "../utils/dateUtils.js";
import { parseTags } from "../utils/tagUtils.js";
import { parseExcludeWords } from "../utils/wordUtils.js";
import { buildMonthlyReportSection } from "./monthlyReport.js";
import { analyzeWordFrequency } from "./wordFrequency.js";
import { collectYearStats } from "./yearStats.js";

/**
 * @param {object} app - Amplenote API object.
 * @param {{zYear: number, topWords: number, tagNames: string, excludeWords?: string, imageDataUrl?: string}} params
 *   Viewer-resolved parameters (already validated and persisted by the settings prompt).
 * @returns {Promise<{noteUUID: string, noteName: string, imageEmbedded: boolean}>}
 */
export async function runYtdWrapped(app, params) {
  if (!params || typeof params !== "object") {
    throw new Error("runYtdWrapped requires viewer params (zYear, topWords, tagNames).");
  }
  const { zYear, topWords, tagNames, excludeWords, imageDataUrl } = params;

  const tagsArray = parseTags(tagNames);
  const noteHandles = filterByCreatedYear(await fetchNoteHandles(app, tagsArray), zYear);
  const noteUUIDs = toUUIDs(noteHandles);

  const excludeSet = new Set([...EXCLUSION_WORDS, ...parseExcludeWords(excludeWords)]);
  const yearEndStats = await collectYearStats(noteHandles, app, zYear, excludeSet);
  const formattedStats = yearEndStats.getFormattedStats();

  let finalResults = buildMonthlyReportSection(formattedStats);

  const topWordsToShow = topWords || DEFAULT_TOP_WORDS;
  finalResults += await analyzeWordFrequency(noteUUIDs, app, {
    topWordsToShow,
    year: zYear,
    topWords,
    tagNames,
    wordCounter: yearEndStats.wordCounter,
    excludeSet,
  });

  const ytdwNoteName = buildReportNoteName();
  const ytdwnoteUUID = await createReportNote(app, ytdwNoteName, [REPORT_TAG]);

  // Optional poster image rendered on-device in the viewer: embed it at the
  // top of the report note. Text-only fallback if attachment is unavailable.
  let imageEmbedded = false;
  let reportContent = finalResults;
  if (imageDataUrl) {
    try {
      const imageUrl = await attachImageToNote(app, ytdwnoteUUID, imageDataUrl);
      if (imageUrl) {
        reportContent = `![](${imageUrl})\n\n---\n\n` + finalResults;
        imageEmbedded = true;
      }
    } catch (error) {
      console.error("[YTDWrapped] Could not embed poster image, saving text only:", error);
    }
  }

  try {
    await writeReportContent(app, ytdwnoteUUID, reportContent);
  } catch (error) {
    // Don't leave an empty/orphan report note behind when the write fails.
    try {
      await deleteReportNote(app, ytdwnoteUUID);
    } catch (cleanupError) {
      console.error("[YTDWrapped] Could not clean up orphan report note:", cleanupError);
    }
    throw error;
  }

  return { noteUUID: ytdwnoteUUID, noteName: ytdwNoteName, imageEmbedded };
}
