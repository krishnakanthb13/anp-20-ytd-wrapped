# Test Report — YTD Wrapped (anp-20)

| Metric              | Result                        |
|:--------------------|:------------------------------|
| Total test suites   | 20 ✅                          |
| Total tests         | 144                            |
| Passed              | 144 ✅                         |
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
| `wordUtils.test.js` | 19 | `countWords` (markdown-aware), `stripMarkdownSyntax`, `tokenizeForFrequency`, counters, `parseExcludeWords` |
| `notesApi.test.js` | 13 | Tag fetching order + multi-tag dedupe, `includeDone` tasks, null-content coercion, CRUD/delete wrappers, poster embed byte cap |
| `dateUtils.test.js` | 11 | Local year/day keys, day-index/day-diff (DST-safe), year filtering, UUID mapping, local-only report naming |
| `viewerTemplate.test.js` | 11 | Dashboard widgets, GitHub-style heatmap, clock+sharing spans, rhythm deltas, XSS/story-line escaping, empty (incl. hidden Save) + dark states |
| `collectYearData.test.js` | 11 | Vocabulary growth, hapax/tokens/bigrams, vault timeline, dry spell, styles/sizes, sharing, clock, quadrant/victory, anatomy, multi-tag dedupe, edit-only streak |
| `onEmbedCall.test.js` | 9 | Host bridge: settings flow, save report, open note, UUID validation, error propagation |
| `settingsApi.test.js` | 9 | Settings read (parallel), native prompt shape/parsing/cancel, persistence, URL guard |
| `ytdReport.test.js` | 9 | **Exact-markdown lock-in**, single-pass fetching, poster embed/fallback, tag parsing, orphan cleanup, exclude-in-markdown |
| `constants.test.js` | 8 | Exclusion-set composition, 10k word limits/caps, byte image cap, report tag |
| `viewerApi.test.js` | 8 | Fullscreen open/navigation fallbacks, style properties, loading/rerender guards |
| `htmlUtils.test.js` | 6 | Escaping of all five HTML-significant chars, number formatting |
| `viewerSettings.test.js` | 6 | Fallbacks, 10000 clamp, tag parsing, exclude merging |
| `monthlyReport.test.js` | 4 | Summary/table/totals/footnote markdown assembly |
| `yearStats.test.js` | 4 | Monthly/total stats, single-pass counter, empty-note regression |
| `ytd-wrapped.test.js` | 4 | Entry contract: `appOption` / `renderEmbed` / `onEmbedCall` |
| `wordFrequency.test.js` | 4 | Precomputed-counter path (no refetch), fetching fallback, custom exclude set, per-note error tolerance |
| `launcher.test.js` | 2 | Viewer launch happy path + alert-on-failure |
| `renderEmbed.test.js` | 2 | Loading placeholder + dashboard render; escaped error fallback |
| `tagUtils.test.js` | 2 | Shared comma-tag parsing (empty entries dropped) |
| `asyncUtils.test.js` | 2 | Bounded-concurrency map preserves order and limit |

Test types covered across the suite: **Happy Path** (every module), **Edge Cases**
(empty/null/zero/clamp boundaries), **Error Handling** (prompt cancel, write failures,
fetch failures, invalid payloads), **Regression** (below).

## Regression Verification

| Past bug / fix | Locked in by |
| :--- | :--- |
| `countWords("")` returned 1, inflating word totals | `wordUtils`, `yearStats`, `ytdReport` tests |
| `countWords` counted markdown scaffolding (tables, headings, comments) | `wordUtils` markdown-scaffolding test |
| Multi-tag selection double-counted notes (duplicate handles) | `notesApi` dedupe test + `collectYearData` two-tag test |
| Report filename mixed UTC date with local time | `dateUtils` local-clock report-name test |
| Streak reset on edit-only days (different day sources) | `collectYearData` edit-only streak test |
| Null note content silently crashed/zeroed a whole slice | `notesApi` null-content coercion test |
| Failed report write left an orphan note | `ytdReport` delete-on-failure test |
| Empty tag entries reached `filterNotes` as blank tags | `ytdReport` tag-parsing test |
| Legacy prompt flow crashed on cancel (destructure of null) | `settingsApi` cancel test |
| Report write failures swallowed → false success | `ytdReport` propagation + `onEmbedCall` `ok:false` tests |
| Save-report path fetched every note twice | `ytdReport` / `wordFrequency` fetch-count assertions |
| Exclude Words ignored in saved markdown | `ytdReport` regression test |
| Sequential per-tag fetches (slow) | `notesApi` order-under-parallel test |
| Counters corrupted by words like `constructor`/`tostring` | `wordUtils` null-prototype test + `collectYearData` hostile-vocabulary cases |
| `STORY_LINE` raw-`JSON.stringify` script breakout risk | `viewerTemplate` hostile-dominant-word test (exactly one `<script>` tag) |

## Known Coverage Gaps (why 9, not 10)

- The in-string client script (cloud spiral layout, month filtering, poster canvas
  drawing, download/blob handling) is verified only structurally (rendered output +
  script parses), not interactively — it has no DOM harness in Jest jsdom here.
- Barrel `index.js` re-exports are covered indirectly via the entry/imports, not directly.
- Real Amplenote host behaviors (native prompt UI, `attachMedia` upload) are mocked
  at the `app.*` boundary by design.

## Reminder

Commit the `test/` folder with the plugin source — it is the verification source of
truth before bundling. Next lifecycle step: `anp-bundle`.
