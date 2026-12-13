# Code Documentation — YTD Wrapped (anp-20-ytd-wrapped)

Concise implementation reference. For user-facing behavior see `README.md`; for audit
history see `SECURITY.md`; for the test inventory see `test/ytd-wrapped.test.md`.

## Architecture

```
ytd-wrapped.js            Entry: { appOption, renderEmbed, onEmbedCall }
lib/
  api/                    ONLY modules allowed to touch app.* (plus entry)
    notesApi.js           filterNotes / getNoteContent / getNoteTasks / write+attach
    settingsApi.js        getExistingSettings / native prompt / saveSettings / alerts
    viewerApi.js          openEmbed, style props, loading HTML, rerender
  constants/
    defaults.js           Setting keys, action names, limits (10000/500/10MB), months
    fillerWords.js        FILLER_WORDS (stopwords) + FORMATTING_WORDS -> EXCLUSION_WORDS
  utils/
    wordUtils.js          countWords, stripMarkdownSyntax, tokenizeForFrequency,
                          counters (null-prototype), top-words, exclude parsing
    htmlUtils.js          escapeHtml (text + attribute safe), formatNumber
    dateUtils.js          year filtering, UUID mapping, report naming
  features/
    launcher.js           appOption: open full-screen viewer (alert on failure)
    viewerSettings.js     Resolve/persist effective settings + merged exclude set
    collectYearData.js    Single-pass aggregation payload for the viewer
    renderEmbed.js        Loading placeholder -> collect -> viewer HTML (error fallback)
    onEmbedCall.js        Validated host bridge: settings prompt / save report / open note
    viewerTemplate (ui/)  Dashboard HTML+CSS, in-iframe client script, poster canvas
    ytdReport.js          Markdown report generation (params-driven, one content pass)
    yearStats.js          Report stats + frequency counter in the same pass
    monthlyReport.js      Summary + monthly table markdown builder
    wordFrequency.js      Word-frequency markdown section (accepts precomputed counter)
```

## Data Flow

1. **Launch** — `appOption` → `launcher.launchYtdViewer` → `viewerApi.openFullscreenViewer`
   (`app.openEmbed()` + navigate to the plugin page). No upfront prompt.
2. **Render** — `renderEmbed` shows a loading placeholder (`setEmbedLoadingHtml`), resolves
   settings (`viewerSettings.resolveViewerSettings`: stored values + fallbacks, top-words
   clamped to `MAX_TOP_WORDS_SETTING`), then `collectYearData` aggregates everything in
   **one pass**: per in-year note it fetches content and tasks exactly once and derives the
   cloud pool (top 10,000 via `MAX_CLOUD_WORDS`), monthly counters, daily word counts,
   writing clock, task quadrant/victory/completion aggregates, sharing flags, lifespans,
   content anatomy, bigrams, task/title vocabularies, styles, sizes, dry spell, cumulative
   vocabulary, and the all-handles vault timeline. `viewerTemplate.buildViewerHtml`
   renders the dashboard; the payload JSON is script-escaped (`jsonForScript`).
3. **Interact** — the iframe reaches the host only through `onEmbedCall` actions
   (`openSettingsPrompt`, `saveReport`, `openNote`), each validated (year range, UUID
   type, payload types). Settings saves re-render the embed; cancelling is a no-op.
4. **Report** — `ytdReport.runYtdWrapped` reuses the same single-pass idea on the host
   side: `collectYearStats` tokenizes during its only content fetch and hands the counter
   to `wordFrequency`, so the saved note never fetches content twice. Write failures
   propagate (no false success). The poster (rendered on a local canvas in the iframe)
   embeds via `note.attachMedia` with a text-only fallback.

## Key Algorithms

- **Tokenization** (`wordUtils.tokenizeForFrequency`): strip Amplenote syntax first
  (HTML comments incl. `cycleColor`/cell JSON, HTML tags, link/image destinations
  keeping text, bare URLs, `=sum(above)` formulas, footnote markers) → lowercase →
  drop non-alphanumerics, excluded words, 1-char and digit-containing tokens.
  All counters are `Object.create(null)` so words like `constructor`/`tostring`
  count correctly. See `../common-issues-and-fixes/word-exclusion-list.md`.
- **Cloud layout** (client script): spiral placement with log-scaled font sizes,
  rect-collision checks, pre-measured text widths; renders at most
  `MAX_CLOUD_RENDER_WORDS` (500) from the 10,000-word pool, so month filtering can
  surface words outside the global top-N. Per-word note details ship only for the
  first 500 ranks to keep the payload lean.
- **Heatmap / writing clock**: CSS grids with explicit placement — heatmap rows are
  Sunday-first weekdays, columns are weeks, month labels sit at the week containing
  each 1st; clock rows are Mon-first weekdays × 24 hour columns. Intensity is
  square-root scaled against the maximum cell.
- **Donuts**: one `segDonut` helper (stroke-dasharray segments) shared by the
  sharing and note-styles cards; flag priority published > shared > archived > private
  keeps segments mutually exclusive.
- **Poster**: pure canvas 2D (1600×2100), no DOM/network; download via `toBlob` +
  object URL (revoked after use), preview `<img>` fallback if download is blocked.

## Limits & Invariants

- `MAX_TOP_WORDS_SETTING = 10000`, `MAX_CLOUD_WORDS = 10000`,
  `MAX_CLOUD_RENDER_WORDS = 500`, `MAX_IMAGE_DATA_URL_CHARS = 10MB`.
- Report markdown is capped by Amplenote at 200k characters per write call — very
  high top-words settings can exceed it; the failure surfaces as an error by design.
- Privacy invariant: no `fetch`/XHR/WebSocket/storage anywhere in `lib/`; data moves
  only through host `app.*` calls. The sole upload path is the explicit
  "Save report note with image" action (`attachMedia` to the user's own account).
- All note-derived strings reach HTML via `escapeHtml` (server) or `textContent`
  (client script); JSON embedded in `<script>` goes through `jsonForScript`.
