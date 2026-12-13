# Design Philosophy — YTD Wrapped (anp-20-ytd-wrapped)

Why this plugin is shaped the way it is. For mechanics see `CODE_DOCUMENTATION.md`;
for usage see `README.md`.

## Core principles

1. **Local-first, unconditionally.** A year-in-review reads your entire vault —
   words, tasks, titles, timestamps. That data should never need to move: no network
   calls, no webfonts, no trackers, no third-party services. The ONE exception is
   deliberate and user-triggered: saving the poster into your own Amplenote note.
   Every feature decision is checked against this boundary first.

2. **Calm over hype.** The early design was loud — 900-weight type, glows, saturated
   contrast. It read as shouting. We moved to a quiet literary system (local serif
   display + system sans, moderate weights, generous line-height) because the content
   is personal writing; the interface should feel like a well-set book page, not a
   marketing hero. Visual excitement lives in the *data* (the cloud, the heatmaps),
   not in chrome.

3. **A dashboard, not an article.** A year review is scanned, compared, and clicked —
   so it is built as tiles and widgets in a 12-column grid, not a scrolling story.
   Every card earns its place by answering a distinct question (how much? when?
   with what words? in what shape?), and cards cross-link: bars and chips filter the
   cloud; word rows open word details; note names open notes.

4. **Prefer free data over more API surface.** The richest visuals we added —
   writing clock, Eisenhower quadrant, victory points, anatomy, sharing donut,
   vocabulary growth, vault timeline — all come from payloads the viewer already
   fetches (timestamps, task objects, raw markdown, handle flags). Zero extra calls
   means zero extra latency, failure modes, or privacy questions. Per-note API calls
   (`getNoteBacklinks`, `getNoteOpenCounts`) and extra endpoints (`getMoodRatings`,
   `getTags`) remain deliberately deferred: they cost a call per note or widen the
   surface for garnish, and can be added later behind empty-data guards.

5. **Syntax is never vocabulary.** Raw Amplenote markdown carries the editor's
   internal words (`cyclecolor`, `colwidth`, `<mark style>`, task JSON). Treating
   those as the user's words would corrupt every frequency feature. Hence the
   three-layer exclusion design (stopwords + formatting words + pre-tokenize syntax
   stripping) documented in `../common-issues-and-fixes/word-exclusion-list.md` —
   belt and braces, because word lists alone can't anticipate future markup.

6. **Fail quietly, degrade gracefully.** Cancelling settings changes nothing.
   A failed poster attachment still saves the text report. A failed write says so
   instead of pretending success. Empty years get an explanation, not a broken
   dashboard. Widgets whose data is empty (e.g. no tasks) say so plainly. Trust in
   a personal-data tool comes from never surprising the user.

7. **Responsive without drama.** The same dashboard must work at phone width and on
   an ultrawide monitor: content capped and centered when wide, widgets stacking
   when narrow, charts scrolling internally instead of breaking their cards, labels
   ellipsizing instead of colliding. Density on desktop, legibility everywhere.

## Non-goals

- No social/sharing features, accounts, or sync — the audience is one person and
  their own notes.
- No cloud-side computation or analytics of any kind.
- No attempt to be a general notes-analytics platform; every metric must answer
  "what was *my* year like?" for a single selected year (plus the vault timeline,
  which exists precisely to give the selected year context).
