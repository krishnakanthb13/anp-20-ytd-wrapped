import { describe, it, expect } from "@jest/globals";
import { FILLER_WORDS, FORMATTING_WORDS, EXCLUSION_WORDS } from "../lib/constants/fillerWords.js";
import {
  MAX_CLOUD_WORDS,
  MAX_CLOUD_RENDER_WORDS,
  MAX_TOP_WORDS_SETTING,
  MAX_IMAGE_BYTES,
  CLOUD_DETAIL_WORD_LIMIT,
  REPORT_TAG,
  MONTH_NAMES,
  EMBED_ACTIONS,
} from "../lib/constants/defaults.js";

describe("Exclusion word sets — Happy Path", () => {
  it("EXCLUSION_WORDS is the union of filler and formatting words", () => {
    for (const word of FILLER_WORDS) expect(EXCLUSION_WORDS.has(word)).toBe(true);
    for (const word of FORMATTING_WORDS) expect(EXCLUSION_WORDS.has(word)).toBe(true);
  });

  it("contains core English stopwords", () => {
    for (const word of ["the", "and", "really", "actually", "don", "however", "myself", "until"]) {
      expect(FILLER_WORDS.has(word)).toBe(true);
    }
  });

  it("contains Amplenote formatting vocabulary", () => {
    for (const word of ["cyclecolor", "backgroundcyclecolor", "colwidth", "collapsed", "cell", "mark", "style", "color", "undefined", "victoryvalue", "completedat", "sum", "amplenote"]) {
      expect(FORMATTING_WORDS.has(word)).toBe(true);
    }
  });

  it("does not exclude meaningful content words", () => {
    for (const word of ["morning", "planning", "journey", "harbor", "world"]) {
      expect(EXCLUSION_WORDS.has(word)).toBe(false);
    }
  });
});

describe("Defaults constants — Happy Path", () => {
  it("raises both word limits to 10000 with a 500 render cap", () => {
    expect(MAX_CLOUD_WORDS).toBe(10000);
    expect(MAX_TOP_WORDS_SETTING).toBe(10000);
    expect(MAX_CLOUD_RENDER_WORDS).toBe(500);
  });

  it("keeps the report tag and a 10MB (byte) image cap", () => {
    expect(REPORT_TAG).toBe("-reports/-ytd-wrapper");
    expect(MAX_IMAGE_BYTES).toBe(10 * 1024 * 1024);
  });

  it("keeps the word-detail cap aligned with the cloud pool", () => {
    expect(CLOUD_DETAIL_WORD_LIMIT).toBe(MAX_CLOUD_WORDS);
  });

  it("defines twelve month names and the three embed actions", () => {
    expect(MONTH_NAMES).toHaveLength(12);
    expect(MONTH_NAMES[0]).toBe("January");
    expect(Object.values(EMBED_ACTIONS)).toEqual(
      expect.arrayContaining(["openSettingsPrompt", "saveReport", "openNote"])
    );
  });
});
