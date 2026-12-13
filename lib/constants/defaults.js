/**
 * @file defaults.js
 * @description Setting keys, defaults, prompt labels, and report constants for YTD Wrapper.
 */

export const SETTING_KEYS = {
  YEAR: "YTD_Year",
  TOP_WORDS: "Top_Number_of_Words",
  TAGS: "TagS",
  EXCLUDE_WORDS: "Exclude_Words",
};

export const EMBED_ACTIONS = {
  OPEN_SETTINGS_PROMPT: "openSettingsPrompt",
  SAVE_REPORT: "saveReport",
  OPEN_NOTE: "openNote",
};

export const DEFAULT_CLOUD_WORDS = 80;
// Words considered for the cloud pool (month filtering can surface any of them).
export const MAX_CLOUD_WORDS = 10000;
// Words actually rendered in the live spiral cloud at once (layout stays responsive).
export const MAX_CLOUD_RENDER_WORDS = 500;
// Ceiling for the user-facing Top Words setting (report list length).
export const MAX_TOP_WORDS_SETTING = 10000;
export const CLOUD_DETAIL_NOTE_LIMIT = 6;
// Never larger than the pool that can be read back; aligned with MAX_CLOUD_WORDS.
export const CLOUD_DETAIL_WORD_LIMIT = MAX_CLOUD_WORDS;

export const DEFAULT_TOP_WORDS = 25;
export const TAG_INPUT_LIMIT = 10;
export const VAULT_GROUP = "^vault";
export const REPORT_TAG = "-reports/-ytd-wrapper";

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const PROMPT_TITLE = "Update the parameters!";
export const PROMPT_LABEL_YEAR = "Update Year for YTD Wrapper / Annual Reviewer";
export const PROMPT_LABEL_TOP_WORDS = "Limit Number - List of Top Words Trend";
export const PROMPT_LABEL_TAGS = "Select any Particular Tag/s. (Leave it blank for All Tags).";
export const PROMPT_LABEL_EXCLUDE_WORDS = "Exclude Words (paragraph — comma or line separated, blank = none)";
export const PROMPT_PLACEHOLDER_EXCLUDE_WORDS = "e.g. names, code words, urls you don't want in the cloud";

// Cap for the locally rendered poster image. Measured in decoded bytes so the
// limit matches the "10 MB" shown in the UI/README (not base64 characters).
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
