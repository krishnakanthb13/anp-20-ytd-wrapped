/**
 * @file wordUtils.js
 * @description Pure word counting and tokenizing helpers for YTD Wrapper.
 */

/**
 * Counts the words in a markdown string after removing formatting scaffolding, so
 * table pipes/separators, headings, list bullets, code-fence ticks, emphasis marks,
 * HTML comments (e.g. cycleColor JSON), and link destinations never inflate the count.
 * @param {string} markdown - Markdown content.
 * @returns {number}
 */
export function countWords(markdown) {
  const text = stripMarkdownSyntax(String(markdown ?? ""))
    .replace(/^\s*\|?[\s:|-]+\|[\s:|-]*$/gm, " ")
    .replace(/\|/g, " ")
    .replace(/^\s{0,3}#{1,6}\s+/gm, " ")
    .replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, " ")
    .replace(/[*`~]/g, " ");
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

/**
 * Removes Amplenote/markdown syntax that raw note content carries, so formatting
 * vocabulary never reaches the frequency counter: HTML comments holding
 * cycleColor/cell/collapsed JSON, HTML tags (<mark style="...">), link/image
 * destinations (link text is kept), bare URLs, table formulas (=sum(above)),
 * and footnote markers. Belt-and-braces alongside FORMATTING_WORDS exclusion.
 * @param {string} content - Note content.
 * @returns {string} - Content with syntax scaffolding removed.
 */
export function stripMarkdownSyntax(content) {
  return content
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1 ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1 ')
    .replace(/\[\^[^\]]*\]/g, ' ')
    .replace(/https?:\/\/\S+|www\.\S+/gi, ' ')
    .replace(/=[a-zA-Z]+\([^)]*\)/g, ' ');
}

/**
 * Strips markdown syntax, lowercases content, strips non-alphanumerics,
 * and drops excluded/short words.
 * @param {string} content - Note content.
 * @param {Set<string>} fillerWords - Words to exclude.
 * @returns {string[]} - Tokens in order of appearance.
 */
export function tokenizeForFrequency(content, fillerWords) {
  return stripMarkdownSyntax(content).toLowerCase()
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(word =>
      word &&
      !fillerWords.has(word) &&
      word.length > 1 &&
      !/\d/.test(word)
    );
}

/**
 * Adds every word to the frequency counter.
 * @param {Object<string, number>} wordCounter - Counter mutated in place.
 * @param {string[]} words - Tokens to count.
 * @returns {Object<string, number>} - The same counter.
 */
export function addWordsToCounter(wordCounter, words) {
  words.forEach(word => {
    wordCounter[word] = (wordCounter[word] || 0) + 1;
  });
  return wordCounter;
}

/**
 * Returns the most frequent words, highest count first.
 * @param {Object<string, number>} wordCounter - Word frequency counter.
 * @param {number} limit - Maximum number of words to return.
 * @returns {Array<[string, number]>}
 */
export function getTopWords(wordCounter, limit) {
  return Object.entries(wordCounter)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
}

/**
 * Parses a comma/whitespace separated list of extra words to exclude from the cloud.
 * @param {string} str - User-entered excluded words.
 * @returns {Set<string>} - Lowercased words to exclude.
 */
export function parseExcludeWords(str) {
  return new Set(
    String(str || "").toLowerCase().split(/[,\s]+/).filter(Boolean)
  );
}

/**
 * Counts the distinct words in a frequency counter.
 * @param {Object<string, number>} wordCounter - Word frequency counter.
 * @returns {number}
 */
export function countUniqueWords(wordCounter) {
  return Object.keys(wordCounter).length;
}
