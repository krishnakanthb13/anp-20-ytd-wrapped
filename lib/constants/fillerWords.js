/**
 * @file fillerWords.js
 * @description Default exclusion criteria for word-frequency analysis, in three layers:
 *  - FILLER_WORDS: ordinary English stopwords (articles, pronouns, auxiliaries,
 *    conjunctions, prepositions, determiners, discourse fillers, contraction fragments).
 *  - FORMATTING_WORDS: words that only appear because of Amplenote/markdown syntax
 *    stored in raw note content (e.g. cycleColor comments, <mark style="...">,
 *    table cell comments, URL/file fragments) — never real vocabulary.
 *  - EXCLUSION_WORDS: the union actually applied by default. The user's own
 *    Exclude Words setting is merged on top of this in viewerSettings/ytdReport.
 */

export const FILLER_WORDS = new Set([
  // articles & determiners
  'a', 'an', 'the', 'this', 'that', 'these', 'those', 'each', 'every',
  'some', 'any', 'no', 'none', 'all', 'both', 'either', 'neither',
  'another', 'other', 'others', 'own', 'same', 'such',
  // pronouns (incl. possessive, objective, reflexive)
  'i', 'you', 'he', 'she', 'it', 'we', 'they',
  'me', 'him', 'her', 'them', 'us',
  'my', 'your', 'his', 'its', 'our', 'their',
  'mine', 'yours', 'hers', 'ours', 'theirs',
  'myself', 'yourself', 'himself', 'herself', 'itself',
  'ourselves', 'yourselves', 'themselves',
  'who', 'whom', 'whose', 'which', 'what', 'where', 'when', 'why', 'how',
  // be / have / do + modals
  'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'having',
  'do', 'does', 'did', 'doing', 'done',
  'will', 'shall', 'can', 'could', 'would', 'should', 'might', 'may', 'must',
  // contraction fragments (apostrophes are stripped by the tokenizer: don't -> don t)
  'don', 'doesn', 'didn', 'isn', 'aren', 'wasn', 'weren', 'hasn', 'haven', 'hadn',
  'won', 'wouldn', 'shouldn', 'couldn', 'mustn', 'needn', 'shan', 'ain',
  'll', 're', 've',
  // conjunctions & subordinators
  'and', 'or', 'but', 'nor', 'if', 'then', 'than', 'so', 'because', 'since',
  'although', 'though', 'while', 'whereas', 'whether', 'unless',
  'until', 'till', 'whenever', 'wherever', 'however', 'therefore', 'thus',
  'hence', 'moreover', 'furthermore', 'nevertheless', 'nonetheless',
  'instead', 'otherwise', 'meanwhile',
  // prepositions
  'of', 'in', 'on', 'at', 'to', 'for', 'with', 'by', 'from', 'as', 'into',
  'onto', 'upon', 'over', 'under', 'above', 'below', 'between', 'among',
  'through', 'against', 'within', 'without', 'during', 'before', 'after',
  'up', 'down', 'out', 'off', 'away', 'around', 'along', 'across', 'behind',
  'beyond', 'beside', 'besides', 'beneath', 'toward', 'towards', 'per', 'via',
  'about', 'against', 'despite',
  // quantifiers & discourse fillers
  'few', 'many', 'much', 'most', 'more', 'less', 'lot', 'lots', 'several',
  'anyway', 'anywhere', 'everywhere', 'nowhere', 'somewhere', 'elsewhere',
  'really', 'actually', 'basically', 'literally', 'simply', 'quite', 'rather',
  'pretty', 'very', 'just', 'only', 'also', 'even', 'still', 'already', 'yet',
  'ever', 'again', 'further', 'once', 'too', 'now', 'here', 'there',
  'like', 'unlike',
]);

/**
 * Words produced purely by Amplenote/markdown formatting in raw note content:
 * highlight color comments (cycleColor/backgroundCycleColor), heading <mark> wrappers,
 * table cell-width comments (cell/colwidth), collapsed-heading comments, task-object
 * properties (victoryValue/completedAt/dismissedAt), HTML tag/attribute names,
 * URL and media-file fragments, and table formula residue (=sum(above)).
 */
export const FORMATTING_WORDS = new Set([
  // Amplenote internal comment/markup vocabulary
  'cyclecolor', 'backgroundcyclecolor', 'colwidth', 'collapsed', 'cell',
  'mark', 'style', 'color', 'colour', 'undefined',
  'victoryvalue', 'completedat', 'dismissedat',
  // generic HTML tag / attribute words leaking from raw markup
  'div', 'span', 'href', 'src', 'class', 'img', 'br', 'meta', 'html', 'htm',
  'true', 'false', 'null',
  // URL / file fragments
  'https', 'http', 'www', 'com', 'org', 'net', 'io',
  'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'pdf', 'mp3', 'mp4', 'zip',
  'md', 'markdown', 'json', 'yaml', 'yml', 'csv', 'uuid',
  // app name + table-formula residue that only comes from generated markup
  'amplenote', 'sum',
]);

export const EXCLUSION_WORDS = new Set([...FILLER_WORDS, ...FORMATTING_WORDS]);
