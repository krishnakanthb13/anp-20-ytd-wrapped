/**
 * @file yearStats.js
 * @description Aggregates per-month and total created/updated/task/word counts for a year.
 * Calls `app` only via the api/ wrappers.
 */

import { getNoteContent, getNoteTasks } from "../api/notesApi.js";
import { MONTH_NAMES } from "../constants/defaults.js";
import { EXCLUSION_WORDS } from "../constants/fillerWords.js";
import { addWordsToCounter, countWords, tokenizeForFrequency } from "../utils/wordUtils.js";

/**
 * Walks every note once, counting creations, updates, tasks, and words for the given year.
 * Also builds the frequency counter during the same content fetch so callers
 * never need a second pass over the notes.
 * @param {object[]} noteHandlesz - Note handles to process.
 * @param {object} app - Amplenote API object.
 * @param {number} [year] - Year to report on.
 * @param {Set<string>} [excludeSet] - Filler/excluded words for the frequency counter.
 * @returns {Promise<{year: number, monthlyStats: object[], totalStats: object, wordCounter: object, getFormattedStats: Function}>}
 */
export const collectYearStats = async (noteHandlesz, app, year = new Date().getFullYear(), excludeSet = EXCLUSION_WORDS) => {
  const wordCounter = Object.create(null);
  // Initialize monthly trackers
  const monthlyStats = Array(12).fill().map(() => ({
    notesCreated: 0,
    notesUpdated: 0,
    taskCount: 0,
    wordCount: 0
  }));

  let totalStats = {
    notesCreated: 0,
    notesUpdated: 0,
    totalTasks: 0,
    totalWords: 0
  };

  // Process each note
  for (const note of noteHandlesz) {
    const createdDate = new Date(note.created);
    const updatedDate = new Date(note.updated);
    const createdYear = createdDate.getFullYear();
    const updatedYear = updatedDate.getFullYear();
    const createdMonth = createdDate.getMonth();

    // Track notes created in specified year
    if (createdYear === year) {
      monthlyStats[createdMonth].notesCreated++;
      totalStats.notesCreated++;
    }

    // Track notes updated in specified year
    if (updatedYear === year) {
      monthlyStats[updatedDate.getMonth()].notesUpdated++;
      totalStats.notesUpdated++;
    }

    // Get and count tasks
    try {
      const tasks = await getNoteTasks(app, note.uuid);
      const taskCount = tasks.length;

      // Add to monthly stats of creation month if in specified year
      if (createdYear === year) {
        monthlyStats[createdMonth].taskCount += taskCount;
      }
      totalStats.totalTasks += taskCount;
    } catch (error) {
      console.error(`Error getting tasks for note ${note.uuid}:`, error);
    }

    // Get and count words in markdown content
    try {
      const markdown = await getNoteContent(app, note.uuid);
      const wordCount = countWords(markdown);

      // Add to monthly stats of creation month if in specified year
      if (createdYear === year) {
        monthlyStats[createdMonth].wordCount += wordCount;
      }
      totalStats.totalWords += wordCount;

      if (createdYear === year) {
        addWordsToCounter(wordCounter, tokenizeForFrequency(markdown, excludeSet));
      }
    } catch (error) {
      console.error(`Error getting content for note ${note.uuid}:`, error);
    }
  }

  return {
    year,
    monthlyStats,
    totalStats,
    wordCounter,
    // Helper function to get formatted stats
    getFormattedStats() {
      return {
        summary: `# <mark style="color:undefined;">**Year ${year} Summary:**<!-- {"cycleColor":"56"} --></mark>\n| | |\n|-|-|\n|**Total Notes Created**|${totalStats.notesCreated}|\n|**Total Notes Updated**|${totalStats.notesUpdated}|\n|**Total Tasks**|${totalStats.totalTasks}|\n|**Total Words**|${totalStats.totalWords}|\n\n`,
        monthlyBreakdown: monthlyStats.map((stats, index) => ({
          month: MONTH_NAMES[index],
          stats
        }))
      };
    }
  };
};
