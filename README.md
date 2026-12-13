# anp-20-ytd-wrapped — YTD Wrapped

A local, full-screen year-in-review dashboard for Amplenote: your notes, words, tasks, and habits for any chosen year, visualized as an interactive dashboard — plus a downloadable poster image and a markdown report note (`-reports/-ytd-wrapper`).

**Icon:** `insights` (Material icon for the plugin note — see the metadata table under Installation).

**▶ Watch the walkthrough:** https://youtu.be/XzKHxicAWAM

Everything is computed **on your device**. No fetches, webfonts, trackers, or third parties; nothing leaves your PC except the poster image when you explicitly choose "Save report note with image" (it uploads to your own Amplenote account via `attachMedia`).

## Installation

Fastest path: install directly from Amplenote — https://www.amplenote.com/plugins/mHrFLdGF9JWViWTXfKcYoNLc — or create the plugin note manually below.

1. **Create a Plugin Note**: Create a new note in Amplenote (e.g., named "YTD Wrapped Plugin").
2. **Setup Metadata Table**: At the very top of the note, create a table with the following rows:

| Field | Value |
| :--- | :--- |
| `name` | YTD Wrapped |
| `description` | Full-screen local year-in-review dashboard (word cloud, writing stats, tasks, habits) with poster download and markdown report note. |
| `icon` | insights |
| `setting` | YTD_Year |
| `setting` | Top_Number_of_Words |
| `setting` | TagS |
| `setting` | Exclude_Words |

3. **Add Settings**: The four `setting` rows above define the configurable keys the plugin reads via `app.settings` (defaults are applied in code — see Configuration below).
4. **Insert Code Block**: Below the table, create a single Javascript code block (type ` ```javascript `).
5. **Paste Compiled Code**: Copy the content from `build/ytd-wrapped.compiled.js` and paste it inside that code block.
6. **Activate**: Go to **Account Settings** -> **Plugins**, and select the note you just created.

## Quick Start

1. Add the plugin (see Installation above; the compiled bundle is `build/ytd-wrapped.compiled.js`, regenerated with `node esbuild.js 20`).
2. Run its app option — the full-screen viewer opens with a loading animation, then your dashboard.
3. Click **Settings** in the viewer to change year, tags, top-words limit, or excluded words (Amplenote's native prompt). Changes recompute instantly.
4. Optional: **Download image** for the poster PNG, or **Save report note with image** to store the markdown report + poster in a `-reports/-ytd-wrapper` note.

## Features

**Dashboard cards**
- KPI tiles: notes created, words written, unique words (vocabulary), writing days, tasks done/open, average words per note — plus humanized equivalents (average novels worth of words, book pages, minutes to read aloud).
- **Word cloud** ("The words of your year"): packed spiral layout over a dark aurora panel. Click a word for its detail panel (counts, months, notes containing it — click through to open). Month filter dropdown and size slider (20–500 rendered from a 10,000-word pool). Clicking a month rhythm bar or month-theme chip filters the cloud.
- **Top words** ranked list with bars (click a row for word details).
- **Monthly rhythm** bars (words per month, with ▲▼ % vs previous month) and **month themes** chips (each month's top word).
- **GitHub-style writing heatmap**: words per day across the year, months on top, Mon/Wed/Fri labels on the left, longest streak and busiest day.
- **Writing clock**: when you write — hour-of-day × weekday heatmap with your peak slot.
- **Longest notes**, **Tasks** (completion ratio + most-tasked notes), **Notes by tag**.
- **Task patterns**: victory points by completion month, Eisenhower quadrant (do/schedule/delegate/avoid), median completion time, repeating tasks.
- **Anatomy of your notes**: images, links, table rows, code blocks, headings, list items, quotes, footnotes.
- **Sharing & lifespans**: published/shared/archived/private donut, revisited-later %, median/longest note lifespan.
- **Vocabulary growth**: cumulative distinct words by month-end.
- **Word lab**: hapax legomena (used once), lexical diversity, longest words, top phrases (bigrams).
- **Vault timeline**: notes per creation year across your vault, current year highlighted.
- **Note styles** donut (prose/list/table/code-heavy), **Rhythm extras** (weekday profile, longest dry spell + comeback, quietest month), **Note sizes** histogram, **Titles & tasks** (untitled %, top title words, top task words).
- **Bookends**: defining word, busiest month, first and last notes of the year.

**Outputs**
- **Poster image** (`ytd-wrapped-{year}.png`, 1600×2100): dark structured canvas with year, scope, story line, headline stats, word cloud, monthly rhythm, and month themes. Rendered locally; if the sandbox blocks download, an on-page preview lets you right-click/long-press to save.
- **Report note**: markdown summary + monthly breakdown table + word-frequency analysis, optionally with the poster embedded at the top, tagged `-reports/-ytd-wrapper`.

**Word hygiene** — the cloud and report exclude English filler words *and* Amplenote's own formatting vocabulary (`cycleColor`, `colwidth`, `<mark style>` tokens, URL fragments…), and the tokenizer strips markdown syntax (comments, tags, link destinations, table formulas) before counting. Displayed word counts strip the same scaffolding (table pipes/separators, headings, list bullets, code-fence ticks, HTML comments) so formatting never inflates "words written". See `../common-issues-and-fixes/word-exclusion-list.md`. Your own Exclude Words setting layers on top.

## Configuration

All settings live in the plugin settings (edited via the viewer's Settings button — Amplenote's native prompt):

| Setting | Key | Default | Notes |
| :--- | :--- | :--- | :--- |
| Year | `YTD_Year` | current year | Validated 1900–2100 |
| Top words limit | `Top_Number_of_Words` | 25 | Max 10,000 (affects report list + top-words data) |
| Tags | `TagS` | all tags | Native tag picker, up to 10 |
| Exclude words | `Exclude_Words` | none | Paragraph input, comma/line separated |

Limits: cloud considers up to 10,000 words but renders at most 500 at once (spiral layout stays responsive); poster embeds are capped at 10 MB **decoded** (measured in bytes, not base64 characters); note that a report with an extremely high top-words limit can exceed Amplenote's 200k-character per-call markdown cap.

## Technical Details (Development)

```bash
node esbuild.js 20        # bundle -> build/ytd-wrapped.compiled.js (IIFE)
$env:NODE_OPTIONS="--experimental-vm-modules"; npx jest "anp-20-ytd-wrapped/test" --verbose
```

- Entry: `ytd-wrapped.js` (exports `appOption`, `renderEmbed`, `onEmbedCall`).
- Code: `lib/` — `api/` (the only modules touching `app.*`), `constants/`, `utils/`, `features/`, `ui/viewerTemplate.js` (dashboard HTML/CSS/client script/poster canvas).
- Tests: `test/` — 20 Jest suites / 144 tests (see `test/ytd-wrapped.test.md`).
- Security: `SECURITY.md` (audit + resolved-warning follow-up).
- Learn more: `CODE_DOCUMENTATION.md` (implementation), `DESIGN_PHILOSOPHY.md` (why).

## Changelog

### [Unreleased]
- Added: vocabulary growth, word lab, vault timeline, note styles, rhythm extras, note sizes, titles & tasks cards; writing clock; task patterns (Eisenhower quadrant, victory points); content anatomy; sharing & lifespans.
- Added: GitHub-style writing heatmap with month/weekday axes; humanized word-count equivalences; month-over-month rhythm deltas.
- Changed: top-words setting ceiling 500 → 10,000; cloud pool 200 → 10,000 words (500 rendered live); calmer serif/sans type system with SVG icons on all cards.
- Changed: exclusion criteria expanded (full stopwords + Amplenote formatting words + pre-tokenize syntax stripping); Exclude Words now also apply in the saved markdown report.
- Fixed: empty notes counted as 1 word; report write failures now surface instead of false success; counters corrupted by words like "constructor" (null-prototype counters); story line now script-escaped JSON.
- Fixed (integrity audit): multi-tag scope no longer double-counts notes (handles deduped by UUID); displayed word counts strip markdown/formatting scaffolding; local-timezone year/day bucketing is consistent and the report filename uses one clock; the writing streak counts edit-only days like `writingDays` does.
- Fixed (robustness): null note content is coerced to empty; a failed report write deletes its orphan note; empty tag entries are dropped; note-open payloads are UUID-validated; `Save report` is hidden on the empty state; the poster cap is measured in decoded bytes; primary/secondary aggregation now share one bounded-concurrency note fetcher.
- Fixed (docs): report `markdown` no longer emits `style="color:undefined;"` on `<mark>` headings.

## Contributing & License

Part of the `amplenote_stg_plugins` staging workspace. Run the test suite before bundling; keep the local-only privacy boundary (no network calls) intact in any contribution.
