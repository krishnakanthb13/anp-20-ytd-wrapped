# Test Report â€” YTD Wrapped (anp-20)

| Metric              | Result                        |
|:--------------------|:------------------------------|
| Total test suites   | 18 ✅                          |
| Total tests         | 120                            |
| Passed              | 120 ✅                         |
| Failed              | 0 ❌                           |
| Skipped             | 0 ⚠️                         |
| Confidence Score    | 9/10                           |
| Regression Coverage | Yes                            |

Runner: Jest (ESM via `--experimental-vm-modules`), jsdom environment from the repo root
`package.json`. Raw output: [`ytd-wrapped.test.log`](./ytd-wrapped.test.log).
Plaintext summary: [`ytd-wrapped.test.txt`](./ytd-wrapped.test.txt).

## Suite Details

| Suite | Tests | Covers |
| :--- | :---: | :--- |
| `wordUtils.test.js` | 17 | `countWords`, `stripMarkdownSyntax`, `tokenizeForFrequency`, counters, `parseExcludeWords` |
| `collectYearData.test.js` | 9 | Vocabulary growth, hapax/tokens/bigrams, vault timeline, dry spell, styles/sizes, sharing, clock, quadrant/victory, anatomy |
| `viewerTemplate.test.js` | 10 | Dashboard widgets, GitHub-style heatmap, clock+sharing spans, rhythm deltas, XSS/story-line escaping, empty + dark states |
| `settingsApi.test.js` | 9 | Settings read, native prompt shape/parsing/cancel, persistence, URL guard |
| `notesApi.test.js` | 8 | Tag fetching order, `includeDone` tasks, CRUD wrappers, poster embed validation/cap |
| `onEmbedCall.test.js` | 8 | Host bridge: settings flow, save report, open note, validation, error propagation |
| `viewerApi.test.js` | 8 | Fullscreen open/navigation fallbacks, style properties, loading/rerender guards |
| `ytdReport.test.js` | 7 | **Exact-markdown lock-in**, single-pass fetching, poster embed/fallback, exclude-in-markdown |
| `constants.test.js` | 7 | Exclusion-set composition, 10k word limits, 500 render cap, report tag |
| `dateUtils.test.js` | 6 | Month numbers, year filtering, UUID mapping, report naming |
| `htmlUtils.test.js` | 6 | Escaping of all five HTML-significant chars, number formatting |
| `viewerSettings.test.js` | 6 | Fallbacks, 10000 clamp, tag parsing, exclude merging |
| `monthlyReport.test.js` | 4 | Summary/table/totals/footnote markdown assembly |
| `yearStats.test.js` | 4 | Monthly/total stats, single-pass counter, empty-note regression |
| `ytd-wrapped.test.js` | 4 | Entry contract: `appOption` / `renderEmbed` / `onEmbedCall` |
| `wordFrequency.test.js` | 3 | Precomputed-counter path (no refetch), fetching fallback, per-note error tolerance |
| `launcher.test.js` | 2 | Viewer launch happy path + alert-on-failure |
| `renderEmbed.test.js` | 2 | Loading placeholder + dashboard render; escaped error fallback |

Test types covered across the suite: **Happy Path** (every module), **Edge Cases**
(empty/null/zero/clamp boundaries), **Error Handling** (prompt cancel, write failures,
fetch failures, invalid payloads), **Regression** (below).

## Regression Verification

| Past bug / fix | Locked in by |
| :--- | :--- |
| `countWords("")` returned 1, inflating word totals | `wordUtils`, `yearStats`, `ytdReport` tests |
| Legacy prompt flow crashed on cancel (destructure of null) | `settingsApi` cancel test |
| Report write failures swallowed â†’ false success | `ytdReport` propagation + `onEmbedCall` `ok:false` tests |
| Save-report path fetched every note twice | `ytdReport` / `wordFrequency` fetch-count assertions |
| Exclude Words ignored in saved markdown | `ytdReport` regression test |
| Sequential per-tag fetches (slow) | `notesApi` order-under-parallel test |
| Counters corrupted by words like `constructor`/`tostring` | `wordUtils` null-prototype test + `collectYearData` hostile-vocabulary cases |
| `STORY_LINE` raw-`JSON.stringify` script breakout risk | `viewerTemplate` hostile-dominant-word test (exactly one `<script>` tag) |

## Initial Run Failures (resolved â€” test drift, no source bugs)

First execution: 116/119 passed. The 3 failures were stale expectations in the new
tests, not source defects, and were corrected to the current intended behavior:

1. `collectYearData` quadrant `avoid` expected 2, actual 3 â€” the fixture's third
   flagless task (on note C) wasn't counted in my hand-computed expectation.
2. `viewerTemplate` heatmap grid substring â€” implementation now uses fluid
   `repeat(53,minmax(10px,1fr))` columns with a pixel `min-width` (post-audit restyle).
3. `viewerTemplate` dark background token â€” now `#15120f` (was `#171512`).

No source files were modified by this test pass (per skill rules). Final run:
**18/18 suites, 120/120 tests green**; bundle re-verified with `node esbuild.js 20`.

## Known Coverage Gaps (why 9, not 10)

- The in-string client script (cloud spiral layout, month filtering, poster canvas
  drawing, download/blob handling) is verified only structurally (rendered output +
  script parses), not interactively â€” it has no DOM harness in Jest jsdom here.
- Barrel `index.js` re-exports are covered indirectly via the entry/imports, not directly.
- Real Amplenote host behaviors (native prompt UI, `attachMedia` upload) are mocked
  at the `app.*` boundary by design.

## Reminder

Commit the `test/` folder with the plugin source â€” it is the verification source of
truth before bundling. Next lifecycle step: `anp-bundle`.
