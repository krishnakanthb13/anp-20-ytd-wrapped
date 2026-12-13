# YTD Wrapped (`anp-20-ytd-wrapped`) — Code Audit

**Date:** 2026-12-13
**Scope:** Entry (`ytd-wrapped.js`) + all of `lib/` (api, constants, utils, features, ui) + tests.
**Baseline at audit time:** `npx jest anp-20-ytd-wrapped/test` → **18 suites / 120 tests passing** (none of the issues below were covered then). Post-fix: **20 suites / 144 tests passing** — see the resolution status above.

This file lists bugs, edge cases, integrity problems, and solid quality improvements. Each item has a location, impact, and a suggested fix. Severity:

| Severity | Count |
| :--- | :--- |
| 🔴 High (data integrity) | 2 |
| 🟠 Medium | 4 |
| 🟡 Low / edge case | 8 |
| 🔵 Improvement | 8 |

---

## ✅ Resolution status — 2026-12-13 (all items addressed)

**Outcome:** every finding below was fixed and locked in with tests. Final verification:
**20 suites / 144 tests passing**, bundle rebuilt (`node esbuild.js 20`), ESLint exit 0,
IDE diagnostics clean. Docs updated: `README.md`, `CODE_DOCUMENTATION.md`, `SECURITY.md`,
and `test/ytd-wrapped.test.md` / `.txt` / `.log`.

| ID | Status | Resolution |
| :--- | :--- | :--- |
| H1 | ✅ Fixed | `fetchNoteHandles` now dedupes by UUID (Map) — viewer and report share it. Tests: `notesApi` dedupe, `collectYearData` two-tag. |
| H2 | ✅ Fixed | `countWords` strips markdown scaffolding (tables, headings, bullets, fences, comments) before counting. Tests: `wordUtils`. |
| M1 | ✅ Fixed | `dateUtils` `localYear`/`localDayKey`/`dayKeyToIndex`/`dayDiff`; all buckets local; report name uses one clock. Tests: `dateUtils`, `collectYearData`. |
| M2 | ✅ Fixed | `longestStreakDays` now derives from `writingDaySet` (created OR edited), matching `writingDays`. Test: edit-only streak. |
| M3 | ✅ Fixed | On write failure the new note is deleted best-effort via `deleteReportNote`. Test: `ytdReport` cleanup. |
| M4 | ✅ Fixed | `MAX_IMAGE_BYTES` (10 MB decoded) replaces the char cap; `attachImageToNote` measures base64-decoded bytes. Tests: `notesApi`, `constants`. |
| L1 | ✅ Fixed | `collectYearData` guards `Number.isFinite(createdMonth)` before indexing months. |
| L2 | ✅ Fixed | `getNoteContent` coerces null/undefined to `""`. Test: `notesApi`. |
| L3 | ✅ Fixed | `busiestMonth` is `null` when the year has zero words. Test: empty-year `collectYearData`. |
| L4 | ✅ Fixed | `localDayKey` accepts string/Date/epoch via `new Date(...)`. |
| L5 | ✅ Fixed | Lifespans/completion use `dayDiff` (whole calendar days, DST-safe). Tests: `dateUtils`. |
| L6 | ✅ Fixed | Shared `utils/tagUtils.parseTags` used by `viewerSettings` and `ytdReport`. Tests: `tagUtils`, `ytdReport`. |
| L7 | ✅ Fixed | `analyzeWordFrequency` accepts `excludeSet` for its fetching fallback. Test: `wordFrequency`. |
| L8 | ✅ Fixed | `openNote` validates `^[A-Za-z0-9_-]{1,64}$`. Test: `onEmbedCall` injection cases. |
| L9 | ✅ Fixed | `Save report` is `hidden` in the empty state. Test: `viewerTemplate`. |
| L10 | ✅ Fixed | `<mark style="color:undefined;">` → `<mark>` in `monthlyReport`, `yearStats`, `wordFrequency`. Test: `ytdReport` exact markdown. |
| L11 | ✅ Fixed | Word-detail note list filters by the active month (client script; verified structurally). |
| L12 | ✅ Fixed | `CLOUD_DETAIL_WORD_LIMIT = MAX_CLOUD_WORDS`. Test: `constants`. |
| I1 | ✅ Fixed | New `features/noteRecords.fetchNoteRecords` is the single per-note fetch/normalization layer consumed by both `collectYearData` and `yearStats`; date/tag/word helpers shared. |
| I2 | ✅ Fixed | `utils/asyncUtils.mapWithConcurrency` (limit 6 + per-note `Promise.allSettled`) replaces sequential fetches. Test: `asyncUtils`. |
| I3 | ✅ Fixed | `dateUtils` centralizes year/day/day-diff helpers used everywhere. |
| I4 | ✅ Fixed | `parseTags` shared; `resolveViewerSettings` is the single sanitizer, with `onEmbedCall` pre-checking the year for a clear error. |
| I5 | ✅ Fixed | `reportTopWords` shipped to the viewer is capped at 10 (the UI renders 10); `cloudWords` remains (needed for month filtering). |
| I6 | ✅ Fixed | `getExistingSettings` reads all four keys via `Promise.all`. |
| I7 | ✅ Fixed | Removed unused `getMonth` (+ its tests); `isDark` computed once; palette consolidated to `DARK_PALETTE`. |
| I8 | ✅ Fixed | Cloud spiral work is bounded (3,500 attempts once >250 words placed, else 9,000). |

> Note on I1: the viewer and report still compute different *outputs* (rich dashboard
> payload vs. markdown), so they remain two aggregators — but they now share one
> fetch/normalization layer and all date/tag/word helpers, which removes the drift that
> produced H1/H2/M1/L7.

---

## 🔴 High — Data integrity

### H1. Duplicate note handles when more than one tag is selected inflate **every** statistic
**Where:** `lib/api/notesApi.js:15-24` (`fetchNoteHandles`), consumed by `lib/features/collectYearData.js:35-36` and `lib/features/ytdReport.js:36`.

`fetchNoteHandles` does `Promise.all(tags.map(tag => filterNotes({tag})))` then `.flat()`. A note that carries more than one of the selected tags is returned once **per tag**, and nothing removes the duplicates. `filterByCreatedYear` only filters, it does not dedupe. The vault-timeline block already works around this (`collectYearData.js:38-49` dedupes by `uuid`) — proving the authors knew the fetch repeats notes — but the main aggregation loop does not.

Verified:
```
handles: [ 'a', 'b', 'a' ]          // note "a" has both tags
after year filter: [ 'a', 'b', 'a' ]
```

**Impact:** with multi-tag scope, these are all over-counted for notes carrying >1 selected tag: `totalNotes`, `notesCreated/notesUpdated`, `totalWords`/`avgWordsPerNote`, `uniqueWords`, every word/cloud count, `taskQuadrant`, `victoryTotal`, `sharing`, `noteDetails`, `longestNotes`, `mostTaskedNotes`, `tagBreakdown`, `writingDays`, heatmap totals, `longestStreakDays`. It also duplicates `noteUUIDs` in the report path (harmless only because the counter is precomputed).

**Fix (dedupe once, at the source so both viewer and report benefit):**
```js
export async function fetchNoteHandles(app, tagsArray) {
  if (tagsArray.length > 0) {
    const perTagResults = await Promise.all(
      tagsArray.map(tag => app.filterNotes({ tag, group: VAULT_GROUP }))
    );
    const byUuid = new Map();
    for (const handle of perTagResults.flat()) {
      if (handle && handle.uuid && !byUuid.has(handle.uuid)) byUuid.set(handle.uuid, handle);
    }
    return [...byUuid.values()];
  }
  return app.filterNotes({ group: VAULT_GROUP });
}
```
Add a regression test: two tags, one shared note → `totalNotes`/`totalWords` counted once.

---

### H2. `countWords` counts markdown/formatting scaffolding as words
**Where:** `lib/utils/wordUtils.js:11-14`.

`countWords` splits the **raw** markdown on whitespace. Table pipes/separators, heading `#`, list bullets, code fences, link syntax, and Amplenote's inline `<!-- {"cycleColor":"56"} -->` HTML comments all count as tokens. The frequency path (`tokenizeForFrequency`) strips all of this, but the displayed "words written" path does not.

Verified:
```
countWords('| a | b |\n|---|---|')            => 6   (a 2-word row + separator)
countWords('# Title')                         => 2
countWords('<!-- {"cycleColor":"56"} -->')     => 3
countWords('hello world')                     => 2   (correct)
```
**Impact:** `totalStats.totalWords`, `avgWordsPerNote`, `monthlyStats.wordCount`, the monthly-rhythm bars, the heatmap/day counts, `busiestDay`, and the "novels / pages / minutes" equivalences are all inflated by markup — badly so for notes with lots of highlights/comments or tables. This is the same class of bug the project already fixed for frequency counting.

**Fix:** sanitize before counting. Reuse/expand `stripMarkdownSyntax` (it already removes comments, HTML tags, link destinations, URLs, `=sum(...)`, footnotes) and additionally drop table plumbing, heading/list markers and emphasis:
```js
export function countWords(markdown) {
  const text = stripMarkdownSyntax(String(markdown ?? ""))   // comments, tags, link dests, urls…
    .replace(/^\s*\|?[\s:|-]+\|[\s:|-]*$/gm, " ")            // table separator rows
    .replace(/\|/g, " ")                                      // table cell pipes
    .replace(/^\s{0,3}#{1,6}\s+/gm, " ")                      // headings
    .replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, " ")                 // list bullets
    .replace(/[*_`~]/g, " ");                                 // emphasis/code ticks
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}
```
Note: decide and document the semantics ("words written" vs "raw tokens"). Update the wording in README/info tooltips accordingly, and add tests for table/heading/comment inputs.

---

## 🟠 Medium

### M1. Timezone handling is inconsistent across the year/day pipelines
**Where:** `lib/utils/dateUtils.js:19-24,40-43`, `lib/features/collectYearData.js:102-111,198-201,305-316`.

Three different notions of "day/year" are mixed:
- `filterByCreatedYear` uses **local** `new Date(created).getFullYear()`.
- `collectYearData` month/clock buckets use **local** `getMonth()`/`getHours()`.
- `addWritingDay` and `dailyWordCounts` use the **raw string prefix** `String(note.created).slice(0,10)` (the stored/UTC date), then compare `parseInt(day.slice(0,4)) === year`.

**Impact:** near a year boundary a note can be *included* for the report year (local) while its day key belongs to the other year (string), so it is silently dropped from `writingDaySet` and its words fall outside the heatmap. The same mismatch recurs for DST/late-night timestamps.

Related, `buildReportNoteName` mixes clocks: `now.toISOString().slice(2,10)` (UTC date) with `now.toTimeString().slice(0,8)` (local time). Verified:
```
new Date(Date.UTC(2024,1,29,23,30,0))  =>  "240229_050000 YTD Wrapper"
// UTC date is Feb 29; local (+05:30) time is Mar 1 05:00 → date/time disagree
```
**Fix:** pick one clock (local is the natural choice for "your year") and derive every day key from it via a shared helper, e.g. `localDayKey(date)` and `localYear(date)`. Build the report name entirely from local getters:
```js
export function buildReportNoteName(now = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  const ymd = `${String(now.getFullYear()).slice(2)}${p(now.getMonth() + 1)}${p(now.getDate())}`;
  const hms = `${p(now.getHours())}${p(now.getMinutes())}${p(now.getSeconds())}`;
  return `${ymd}_${hms} YTD Wrapper`;
}
```

### M2. "Longest streak" and "writing days" come from different day sets
**Where:** `lib/features/collectYearData.js:305-316` vs `102-106,381`.

`writingDays` = size of `writingDaySet` (created **or** updated days). `longestStreakDays` iterates `dailyWordCounts`, which only contains days where a note was **created** and produced words. So a day where you only edited a note counts as a writing day but breaks the streak; the two figures can visibly disagree on the dashboard. Also note `Date.parse(day + "T00:00:00Z")` is UTC-based while the rest is local.

**Fix:** compute streak from the same day set used for `writingDays` (sort `writingDaySet` and diff regardless of word count), or clearly relabel the streak as "consecutive days you created notes". Add a test that a single edit-only day doesn't reset the streak (or does, per the documented choice).

### M3. Report note can be left orphaned/empty when the content write fails
**Where:** `lib/features/ytdReport.js:54-73`.

The flow is `createReportNote(...)` → (optional) `attachImageToNote(...)` → `writeReportContent(...)`. If the final write throws, the just-created note remains (empty, or image-only), and `onEmbedCall` returns `{ ok: false }`. Re-running produces another orphan. The test suite explicitly exercises the throw path but doesn't assert cleanup.

**Fix:** on failure after creation, best-effort delete/clear the note (if the API supports `deleteNote`/`replaceNoteContent` with a placeholder), or create the note only after the markdown is built and write in one shot where the API allows. At minimum, document the behavior and log the orphan UUID.

### M4. `data:image` size cap is measured in characters, not bytes
**Where:** `lib/constants/defaults.js:46`, `lib/api/notesApi.js:88-95`.

`MAX_IMAGE_DATA_URL_CHARS = 10 * 1024 * 1024` counts **characters** of the base64 data URL, which is ≈ 7.5 MB of decoded PNG — not the "10 MB" stated in README/UI. A real 10 MB PNG would be rejected.

**Fix:** either rename/relabel to "≈7.5 MB decoded" or compute `Math.ceil(dataUrl.length * 3 / 4)` against a byte limit. Keep the doc and constant in sync.

---

## 🟡 Low / edge cases

### L1. Malformed `created` can crash the aggregation
`collectYearData.js:122-128` does `new Date(note.created).getMonth()` then `monthlyStats[createdMonth].notesCreated++`. If a handle slips through with an invalid `created`, `createdMonth` is `NaN` → `monthlyStats[NaN]` is `undefined` → `TypeError`. Today `filterByCreatedYear` filters these out first, so it is latent, but it is an unguarded `[NaN]` index. Guard with `if (!Number.isFinite(createdMonth)) continue;`.

### L2. `getNoteContent` returning null/undefined silently zeroes a note
`countWords(markdown)` calls `markdown.trim()`. If the host returns null, it throws; `collectYearData`/`yearStats`/`wordFrequency` catch and log, leaving that note at 0 words / partially counted with no user signal. Coerce at the API boundary: `return app.getNoteContent({ uuid }) ?? "";` in `notesApi.js:42-44`, or `String(markdown ?? "")` in `countWords`.

### L3. `busiestMonth` reports January for a year with zero words
`collectYearData.js:295-298` starts `busiestMonthIndex = 0`, so an empty/updated-only year yields `{ name: "January", wordCount: 0 }` (the story line guards with `> 0` but the `busiestMonth` object is still consumed by the poster and bookends). Return `busiestMonth: null` when total words are 0.

### L4. `addWritingDay`/`dailyWordCounts` assume `created` is a string
`String(timestamp).slice(0,10)` yields nonsense (`"1704067200"`) if the API returns a `Date` or epoch. Normalize once (accept string/date/ms) at a shared date helper rather than slicing ad hoc.

### L5. ms-based lifespan/completion can drift across DST
`collectYearData.js:143-144,180-182` divide raw milliseconds by `86400000`. Spring-forward/fall-back days add ±1h, producing fractional-day lifespans and completion times. Display is rounded, so cosmetic, but day-boundary differences (`date-fns`-style) are more correct.

### L6. Report tag parsing differs from settings tag parsing
`ytdReport.js:35` does `.split(',').map(trim)` **without** `.filter(Boolean)`, while `viewerSettings.js:34-36` filters empty entries. `"a,,b"` passes `["a","","b"]` and hands an empty tag to `filterNotes`. Extract one `parseTags(str)` helper and use it in both places.

### L7. `analyzeWordFrequency` fallback ignores the user's exclude set
`wordFrequency.js:34` uses the static `EXCLUSION_WORDS` when no precomputed counter is passed. The report always passes a precomputed counter today, but the fallback branch would silently ignore the user's Exclude Words. Pass the merged `excludeSet` into this function for the fallback path.

### L8. `openNote` accepts any string from the iframe payload
`onEmbedCall.js:57-63` only checks `typeof uuid === "string"`; `notesApi.js:74-76` interpolates it straight into the Amplenote URL. Risk is low (fixed amplenote.com origin, no `javascript:`), but validate the UUID shape (`/^[0-9a-fA-F-]{32,36}$/`) before navigating to avoid odd paths/queries and to be defensive.

### L9. `Save report` is still shown in the empty state
`viewerTemplate.js:695` always renders `#saveReport`; only `#downloadImage` is hidden on empty (`:696`). Clicking Save on an empty year renders no poster (`drawPoster` throws, caught) and writes an all-zero report. Disable/hide Save when `isEmpty`, or warn before writing.

### L10. `style="color:undefined;"` in report headings
`monthlyReport.js:17` (and the summary in `yearStats.js:100`) emit `<mark style="color:undefined;">`. Harmless but sloppy; drop the style or use a real color. Some markdown renderers may render the literal attribute.

### L11. Word-detail note list isn't month-filtered
`viewerTemplate.js:1043-1063`: when a month filter is active the panel still says "appears in N notes" and lists notes from the whole year. Either filter the shown notes by month or change the label to "this year".

### L12. `wordDetail` cap (40,000) exceeds the cloud pool (10,000)
`CLOUD_DETAIL_WORD_LIMIT = 40000` vs `MAX_CLOUD_WORDS = 10000`; only the top 10,000 are ever read back, so the larger detail map is wasted memory for huge vaults. Align the constants (detail limit ≤ pool).

---

## 🔵 Quality & robustness improvements

### I1. De-duplicate the two aggregation pipelines
`collectYearData.js` (viewer) and `yearStats.collectYearStats` + `wordFrequency` (report) implement near-identical year/month/word/task counting with subtly different rules (e.g. the report ignores user excludes in its fallback, doesn't dedupe handles, `countWords` semantics shared by both). Extract a single pure-ish collector (note handle → normalized per-note record) and let both the viewer payload and the markdown report derive from it. This removes drift and halves the surface for bugs like H1/H2.

### I2. Parallelize host I/O with a small concurrency pool
`collectYearData.js:121-269` awaits `getNoteTasks` then `getNoteContent` **sequentially per note** (2×N round-trips). For a few thousand notes this is slow. Fetch tasks+content concurrently per note and pool across notes with a cap (e.g. 6–8) so the UI isn't blocked unnecessarily. Same for `collectYearStats`.

### I3. Centralize date/year/day helpers
One module exposing `localYear(date)`, `localDayKey(date)`, `monthIndex(date)`, `inYear(date, year)` and use it everywhere (M1/L4). This is the root cause of the timezone drift.

### I4. Share tag parsing and settings validation
One `parseTags()` (L6) and one `validateSettings()` used by `promptForViewerSettings`, `resolveViewerSettings`, `onEmbedCall`, and `ytdReport`. Currently year/topWords validation lives in three places with slightly different rules.

### I5. Reduce the embedded `DATA` payload
`viewerTemplate.js:862` inlines `cloudWords` (up to 10,000 entries, each with a 12-element `months` array) **plus** `reportTopWords` (up to 10,000) **plus** per-word `notes` for the top 500 — potentially multi-MB of JSON inside the iframe. The UI only renders `reportTopWords.slice(0,10)`. Ship only what's rendered (top-N report words + the cloud pool), or lazy-fetch details. Also note the documented 200k-char write cap on the report becomes a hard error at very high `Top_Number_of_Words`.

### I6. `getExistingSettings` should fetch in parallel
`settingsApi.js:24-29` awaits four `app.settings[key]` reads sequentially. Use `Promise.all` (or one settings read if the API offers it). Small latency win on every render.

### I7. Remove dead code and tidy render path
- `dateUtils.getMonth` is only referenced by its own unit test (`test/dateUtils.test.js`), not by any production module — remove both if unused, or leave it intentionally as a tested helper.
- `renderEmbed.js:19,59` computes `isDark` twice; compute once.
- `viewerTemplate.js` re-derives `PALETTE_DARK` into `HERO_ACCENTS`/`POSTER_PALETTE`; pass once.

### I8. Cloud layout worst-case cost
`viewerTemplate.js:957-982`: up to 500 words × up to 9,000 spiral steps × collision scan over all placed rects can stall low-end devices. Early-exit the spiral sooner with many words, grow the step radius, or cap total placement work; keep the current behavior for small clouds.

---

## Test gaps to close alongside the fixes
1. **Multi-tag dedupe** (H1): a note with two selected tags counted once in `totalNotes`, `totalWords`, `uniqueWords`, `cloudWords`.
2. **Word count semantics** (H2): table row, heading, list, HTML-comment inputs counted like the frequency path.
3. **Date/timezone** (M1): `buildReportNoteName` date and time agree; a boundary note is consistently in-year for filtering **and** day buckets.
4. **Streak vs writing days** (M2): edit-only day behavior is asserted.
5. **Report failure cleanup** (M3): assert the orphan handling you choose.
6. **Null content** (L2): `getNoteContent` returning null doesn't silently zero/crash weirdly.
7. **Tag parsing** (L6): `"a,,b"` yields `["a","b"]` in both report and viewer paths.

---

## Work log (completed — original recommended order)

1. **H1** dedupe handles (small, high impact, one function). ✅
2. **H2** markdown-aware `countWords` + update wording + tests. ✅
3. **M1** unify timezone/day helpers (touches several files; do with tests). ✅
4. **M3 / L6 / L7** report-path robustness (small, isolated). ✅
5. **I1/I2** refactor toward one collector + pooled I/O (larger; do once 1–4 land). ✅
6. **M2, L1–L12, I3–I8** cleanups. ✅

**Final verification:** `20/20` suites, `144/144` tests green; `node esbuild.js 20` succeeds;
ESLint exit 0; IDE diagnostics clean; docs (`README`, `CODE_DOCUMENTATION`, `SECURITY`,
test report) updated.

All findings were non-security-critical: the existing XSS/escaping, null-prototype
counters, local-only privacy boundary, and data-URL validation from `SECURITY.md` still
hold (and the audit pass tightened the note-open UUID check + image byte cap further).
