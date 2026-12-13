import { describe, it, expect } from "@jest/globals";
import {
  countWords,
  stripMarkdownSyntax,
  tokenizeForFrequency,
  addWordsToCounter,
  getTopWords,
  parseExcludeWords,
  countUniqueWords,
} from "../lib/utils/wordUtils.js";
import { EXCLUSION_WORDS } from "../lib/constants/fillerWords.js";

describe("countWords — Happy Path", () => {
  it("counts whitespace-separated words", () => {
    expect(countWords("hello world again")).toBe(3);
    expect(countWords("  spaced   out\nwords\t")).toBe(3);
  });
});

describe("countWords — Edge Cases", () => {
  it("returns 0 for empty and whitespace-only strings", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("  \n  ")).toBe(0);
  });

  it("ignores markdown/formatting scaffolding instead of counting it as words", () => {
    expect(countWords("| a | b |\n|---|---|")).toBe(2); // pipes + separator dropped
    expect(countWords("# Title")).toBe(1); // heading marker dropped
    expect(countWords("- alpha one\n- beta two")).toBe(4); // list bullets dropped
    expect(countWords('<!-- {"cycleColor":"56"} -->')).toBe(0); // HTML comment dropped
    expect(countWords("```\ncode\n```")).toBe(1); // fence ticks dropped
  });

  it("coerces null/undefined to 0 words", () => {
    expect(countWords(null)).toBe(0);
    expect(countWords(undefined)).toBe(0);
  });
});

describe("stripMarkdownSyntax — Happy Path", () => {
  it("removes Amplenote HTML comments holding cycleColor JSON", () => {
    const out = stripMarkdownSyntax('==morning==<!-- {"cycleColor":"56"} --> pages');
    expect(out).toContain("morning");
    expect(out).not.toContain("cycleColor");
  });

  it("removes HTML tags such as <mark style=...>", () => {
    const out = stripMarkdownSyntax('<mark style="color:undefined;">**Planning**</mark>');
    expect(out).not.toContain("mark");
    expect(out).not.toContain("undefined");
    expect(out).toContain("Planning");
  });

  it("keeps link text but drops link and image destinations", () => {
    const out = stripMarkdownSyntax("[sunrise](https://example.com/path) ![harbor](https://img.example.com/x.png)");
    expect(out).toContain("sunrise");
    expect(out).toContain("harbor");
    expect(out).not.toContain("example.com");
  });

  it("removes bare URLs, table formulas, and footnote markers", () => {
    const out = stripMarkdownSyntax("see https://bare.example.com/a =sum(above) note[^1]");
    expect(out).not.toContain("example.com");
    expect(out).not.toContain("sum");
    expect(out).not.toContain("[^1]");
    expect(out).toContain("see");
  });
});

describe("tokenizeForFrequency — Happy Path", () => {
  it("lowercases and returns kept tokens in order", () => {
    expect(tokenizeForFrequency("Planning PAGES planning", EXCLUSION_WORDS)).toEqual(["planning", "pages", "planning"]);
  });
});

describe("tokenizeForFrequency — Edge Cases", () => {
  it("drops filler words, one-letter tokens, and digit-containing tokens", () => {
    const tokens = tokenizeForFrequency("the a really x7 road2 alpha", EXCLUSION_WORDS);
    expect(tokens).toEqual(["alpha"]);
  });

  it("returns an empty array for empty content", () => {
    expect(tokenizeForFrequency("", EXCLUSION_WORDS)).toEqual([]);
  });

  it("never leaks Amplenote formatting vocabulary", () => {
    const soup = '# <mark style="color:undefined;">**Planning**<!-- {"cycleColor":"56"} --> pages';
    const tokens = tokenizeForFrequency(soup, EXCLUSION_WORDS);
    expect(tokens).toEqual(["planning", "pages"]);
  });
});

describe("addWordsToCounter — Regression", () => {
  it("counts words colliding with Object.prototype names correctly on null-prototype counters", () => {
    const counter = Object.create(null);
    addWordsToCounter(counter, ["constructor", "constructor", "tostring", "valueof", "hasownproperty"]);
    expect(counter.constructor).toBe(2);
    expect(counter.tostring).toBe(1);
    expect(counter.valueof).toBe(1);
    expect(counter.hasownproperty).toBe(1);
  });

  it("returns the same counter object it was given", () => {
    const counter = Object.create(null);
    expect(addWordsToCounter(counter, ["alpha"])).toBe(counter);
  });
});

describe("getTopWords — Happy Path", () => {
  it("returns highest counts first, capped at the limit", () => {
    expect(getTopWords({ alpha: 2, beta: 5, gamma: 1 }, 2)).toEqual([["beta", 5], ["alpha", 2]]);
  });
});

describe("getTopWords — Edge Cases", () => {
  it("returns an empty array for an empty counter", () => {
    expect(getTopWords({}, 5)).toEqual([]);
  });
});

describe("parseExcludeWords — Happy Path", () => {
  it("parses comma, whitespace, and newline separated words lowercased", () => {
    expect(parseExcludeWords("Foo, bar\nBAZ  qux")).toEqual(new Set(["foo", "bar", "baz", "qux"]));
  });
});

describe("parseExcludeWords — Edge Cases", () => {
  it("returns an empty set for nullish and empty input", () => {
    expect(parseExcludeWords(null)).toEqual(new Set());
    expect(parseExcludeWords(undefined)).toEqual(new Set());
    expect(parseExcludeWords("")).toEqual(new Set());
  });
});

describe("countUniqueWords — Happy Path", () => {
  it("counts distinct keys", () => {
    expect(countUniqueWords({ a: 4, b: 1 })).toBe(2);
    expect(countUniqueWords({})).toBe(0);
  });
});
