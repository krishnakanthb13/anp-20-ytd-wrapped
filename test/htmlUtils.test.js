import { describe, it, expect } from "@jest/globals";
import { escapeHtml, formatNumber } from "../lib/utils/htmlUtils.js";

describe("escapeHtml — Happy Path", () => {
  it("escapes all five HTML-significant characters", () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
  });

  it("neutralizes script injection attempts in note titles", () => {
    const out = escapeHtml('<script>alert(1)</script>');
    expect(out).not.toContain("<script>");
    expect(out).toContain("&lt;script&gt;");
  });
});

describe("escapeHtml — Edge Cases", () => {
  it("returns empty string for null and undefined", () => {
    expect(escapeHtml(null)).toBe("");
    expect(escapeHtml(undefined)).toBe("");
  });

  it("stringifies numbers", () => {
    expect(escapeHtml(2024)).toBe("2024");
  });
});

describe("formatNumber — Happy Path", () => {
  it("formats with thousands separators", () => {
    expect(formatNumber(1234567)).toBe("1,234,567");
  });
});

describe("formatNumber — Edge Cases", () => {
  it("formats zero and nullish values as 0", () => {
    expect(formatNumber(0)).toBe("0");
    expect(formatNumber(null)).toBe("0");
    expect(formatNumber(undefined)).toBe("0");
  });
});
