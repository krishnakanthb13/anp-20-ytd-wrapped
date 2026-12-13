# Security Audit — YTD Wrapped (anp-20-ytd-wrapped)
**Date**: 2026-12-13
**Auditor**: Agent

## Integrity & Robustness Follow-up — 2026-12-13
**Date**: 2026-12-13
**Auditor**: Agent

| Severity  | Count |
|-----------|-------|
| 🔴 Critical | 0 |
| 🟡 Warning  | 0 |
| 🟢 Passed   | 16 |

No new security issues. The privacy boundary is unchanged: still no
`fetch`/`XHR`/`WebSocket`/storage in `lib/`, and all note-derived strings still reach
HTML via `escapeHtml` (server) or `textContent` (client) with `jsonForScript` for the
embedded `DATA`/`STORY_LINE`. Hardening done in this pass:

- **Note-open payload validation** (`lib/features/onEmbedCall.js`) — the `openNote`
  UUID now must match `^[A-Za-z0-9_-]{1,64}$` before it is interpolated into an
  Amplenote URL, so an arbitrary iframe payload cannot inject path/query fragments.
- **Poster byte cap** (`lib/api/notesApi.js`) — the `data:image/` size check now
  measures **decoded bytes** (`MAX_IMAGE_BYTES = 10 MB`) instead of base64 characters,
  matching the advertised limit and rejecting genuinely oversized uploads.
- **Null-content coercion** (`lib/api/notesApi.js`) — `getNoteContent` returns `""` for
  null/undefined so one missing note cannot crash or zero a whole aggregation slice.
- **Orphan cleanup** (`lib/features/ytdReport.js`) — a failed report content write now
  best-effort deletes the just-created note (no leaked empty note).
- **Integrity (non-security)** — multi-tag notes are deduplicated by UUID (no double
  counting); displayed word counts strip markdown scaffolding; local-time bucketing and
  the report filename are consistent; the report's `<mark>` headings no longer emit
  `style="color:undefined;"`.

---

## Follow-up Audit — 2026-12-13 (warnings resolved)
**Date**: 2026-12-13
**Auditor**: Agent

| Severity  | Count |
|-----------|-------|
| 🔴 Critical | 0 |
| 🟡 Warning  | 0 |
| 🟢 Passed   | 11 |

### Resolved
- 🟡→🟢 **STORY_LINE script escaping** (`lib/ui/viewerTemplate.js`) — Fixed: a shared
  `jsonForScript` helper now applies `\u003c`/`\u003e`/`\u0026` escaping to both the
  `DATA` payload and `STORY_LINE`. Verified: grep confirms the raw
  `JSON.stringify(buildStoryLine(...))` interpolation is gone; viewer renders and the
  inline script parses.
- 🟡→🟢 **Plain-object counters** (`lib/utils/wordUtils.js` consumers in
  `lib/features/collectYearData.js`, `lib/features/yearStats.js`,
  `lib/features/wordFrequency.js`) — Fixed: all word/bigram/task/title/tag/daily
  counters are now `Object.create(null)`, so tokens can never collide with inherited
  properties. Verified with mock data: notes containing `constructor`, `tostring`,
  `valueof`, and `hasownproperty` now count numerically (2/3/1/1), and a tag literally
  named `constructor` is counted correctly.
- Post-fix verification: Prettier `--check` clean, ESLint exit 0, bundle succeeds
  (`node esbuild.js 20`), mock regression suite passes (render, settings prompt,
  save-report, tokenizer exclusion, counter/story-line fixes above).

---

## Initial Audit (2026-12-13, preserved)

## Summary
| Severity  | Count |
|-----------|-------|
| 🔴 Critical | 0 |
| 🟡 Warning  | 2 |
| 🟢 Passed   | 9 |

## Findings

### 🔴 Critical
- None.

### 🟡 Warning
- **Defense-in-depth: raw `JSON.stringify` for `STORY_LINE`** — `lib/ui/viewerTemplate.js:813`
  `var STORY_LINE = ${JSON.stringify(buildStoryLine(data))};` is interpolated into the
  inline `<script>` block without the `\u003c`/`>`/`&` escaping applied to `safeDataJson`
  (line 313). Not currently exploitable: the interpolated values are the dominant word
  (tokenizer output, `[a-z0-9]` charset only — cannot contain `<`), a static month name,
  and numbers. Recommended hardening: apply the same escaping to `STORY_LINE` so the
  guarantee doesn't depend on the tokenizer charset forever.
- **Plain-object counters read inherited properties** — `lib/utils/wordUtils.js`
  (`addWordsToCounter`), counters in `lib/features/collectYearData.js` and
  `lib/features/yearStats.js`
  Counters are `{}` literals and increments use `(counter[word] || 0) + 1`. A note
  containing the word `constructor` (likewise `toString`, `valueOf`, `hasOwnProperty`)
  reads the inherited `Object.prototype` function, producing a corrupted string count
  (verified locally). Impact is limited to wrong counts/ordering for those specific
  words — no prototype pollution is possible because the tokenizer strips non-alphanumerics,
  so `__proto__` can never be a key. Recommended fix: `Object.create(null)` counters (or
  `Map`) so words can never collide with inherited properties.

### 🟢 Passed
- No hardcoded secrets or credentials found. The only 20+ character string literal in
  `lib/` is `backgroundcyclecolor`, an exclusion-list token in
  `lib/constants/fillerWords.js` — a false positive. No variable names matching
  `key`/`token`/`secret`/`password`/`api_key`/`auth` patterns holding values.
- No `eval(`, `new Function`, `document.write`, `insertAdjacentHTML`, or `outerHTML`
  anywhere in `lib/` or the entry file.
- No `innerHTML` assignment anywhere. The in-viewer client script builds DOM with
  `createElement` + `textContent` (`el()` helper in `viewerTemplate.js`), so note
  titles, words, and phrases render as text, never markup.
- Server-side HTML template escapes all note-derived values (note names, tag names,
  words, phrases, dates, UUIDs in attributes) via `escapeHtml()` in
  `lib/utils/htmlUtils.js`, which escapes `& < > " '` — safe for both text and
  quoted-attribute contexts. Error fallback in `renderEmbed.js` escapes error messages.
- `DATA` JSON embedded in the `<script>` block escapes `<`, `>`, and `&`
  (`safeDataJson`, `viewerTemplate.js:313`), preventing `</script>` breakout via note content.
- No network egress from plugin code: no `fetch(`, `XMLHttpRequest`, `WebSocket`,
  `sendBeacon`, cookies, or web storage. All data access goes through host `app.*`
  calls; the only URLs constructed are Amplenote's own (`navigate` to plugin/note pages),
  matching sibling plugin patterns. Computes and renders entirely locally.
- Downstream sinks validated: poster image embed checks the `data:image/` prefix and a
  10 MB cap before calling `attachMedia` (`lib/api/notesApi.js`); download filename is
  built from the numeric year only; object URLs are revoked after use.
- Regexes over note content are linear/lazy (no catastrophic backtracking patterns);
  Amplenote also caps markdown passed to the API at 200k characters per call.
- Dependencies: the plugin bundle has **zero** external imports (all relative `./lib/...`),
  so nothing third-party ships. `npm audit` at the repo root reports 19 moderate
  advisories in dev tooling (jest tree), 0 high/critical — none reachable from this plugin.
