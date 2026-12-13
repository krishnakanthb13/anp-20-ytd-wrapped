/**
 * @file wordFrequency.js
 * @description Builds the word frequency section of the YTD Wrapper report.
 * Calls `app` only via the api/ wrappers; returns its section instead of
 * mutating an outer string, so the caller concatenates in the original order.
 */

import { getNoteContent } from "../api/notesApi.js";
import { getPluginSettingsUrl } from "../api/settingsApi.js";
import { EXCLUSION_WORDS } from "../constants/fillerWords.js";
import {
  addWordsToCounter,
  countUniqueWords,
  getTopWords,
  tokenizeForFrequency,
} from "../utils/wordUtils.js";

/**
 * Counts word frequencies across the given notes and builds the markdown section.
 * @param {string[]} noteUUIDs - Note UUIDs to analyze.
 * @param {object} app - Amplenote API object.
 * @param {{topWordsToShow: number, year: number, topWords: number, tagNames: string, wordCounter?: object, excludeSet?: Set<string>}} ctx
 *   `wordCounter` may be precomputed by the caller (see collectYearStats) to avoid refetching every note.
 *   `excludeSet` is used only by the fetching fallback so it honors the user's Exclude Words.
 * @returns {Promise<string>} - Markdown section.
 */
export async function analyzeWordFrequency(noteUUIDs, app, { topWordsToShow, year, topWords, tagNames, wordCounter: precomputedWordCounter, excludeSet }) {
  let wordCounter = precomputedWordCounter || Object.create(null);

  if (!precomputedWordCounter) {
    const exclusions = excludeSet || EXCLUSION_WORDS;
    // Process each note
    for (const uuid of noteUUIDs) {
      try {
        const content = await getNoteContent(app, uuid);
        addWordsToCounter(wordCounter, tokenizeForFrequency(content, exclusions));
      } catch (error) {
        console.error(`Error processing note ${uuid}:`, error);
      }
    }
  }

  // Sort words by frequency
  const sortedWords = getTopWords(wordCounter, topWordsToShow);

  let section = ``;

  // Print results
  section += `---`;
  section += `\n# <mark>**Word Frequency Analysis**<!-- {"cycleColor":"57"} --></mark>\n`;
  section += `Showing top ${topWordsToShow} words.\n`;

  // Create table data in Markdown format
  const tableData = sortedWords.reduce((acc, [word, count]) => {
    acc.push(`| ${word} | ${count} |`);
    return acc;
  }, ["| | |", "|-|-|", "| **Word** | **Count** |"]);

  // Display Markdown table
  section += `${tableData.join("\n")}`;

  // Display total unique words
  const uniqueWords = countUniqueWords(wordCounter);
  section += `\n\nTotal unique words found: ${uniqueWords}.\n\n`;
  section += `---`;
  const pluginSettingUrl = getPluginSettingsUrl(app);
  section += `\n> You can navigate to the [AN Plugin Settings](${pluginSettingUrl}) and update the parameters in the settings based on your requirements.\n> This report is generated at: ${new Date()}.\n> *User Input Details:* **Year:** ${year}; **Limit:** ${topWords}; **Tags:** [${tagNames || "All"}]`;

  return section;
}
