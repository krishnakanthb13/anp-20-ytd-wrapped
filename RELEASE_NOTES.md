# Release Notes

## v0.0.26 (2026-12-13) 🚀

First packaged release of YTD Wrapped: a full-screen, fully local year-in-review dashboard for Amplenote — word cloud, writing stats, tasks, and habits for any chosen year, with a downloadable poster image and a markdown report note. Everything is computed on-device; nothing leaves your PC except the poster image when you explicitly save the report note to your own Amplenote account.

🎬 Walkthrough: https://youtu.be/XzKHxicAWAM · Install: https://www.amplenote.com/plugins/mHrFLdGF9JWViWTXfKcYoNLc

### 🚀 New Features
- ✨ Full-screen dashboard viewer with KPI tiles (notes, words, unique words, writing days, tasks, averages) plus humanized equivalents like novels/pages/minutes of reading.
- ☁️ Cinematic interactive word cloud — click any word for its detail panel, filter by month, resize the cloud live (20–500 rendered from a 10,000-word pool).
- 📈 Monthly rhythm bars with month-over-month deltas and month-theme chips that filter the cloud.
- 🟩 GitHub-style writing heatmap (months on top, weekdays on the side) with busiest-day and streak stats.
- 🕐 Writing clock — when you write, by weekday × hour, with your peak writing slot.
- ✅ Task patterns: victory points by completion month, Eisenhower quadrant, median completion time, repeating tasks; plus completion progress and most-tasked notes.
- 🧩 Note insights: longest notes, notes-by-tag, content anatomy counts, sharing donut, note lifespans, vocabulary growth curve, word lab (hapax, lexical diversity, longest words, top phrases), vault timeline, note styles, rhythm extras, note sizes, titles & tasks vocabularies, and bookends (defining word, first/last notes).
- ⓘ A small hover info button on every card explaining how to read it.
- 🖼️ Downloadable poster image (`ytd-wrapped-{year}.png`, 1600×2100) rendered locally, with an on-page preview fallback.
- 📝 Report note with optional embedded poster, tagged `-reports/-ytd-wrapper`.
- ⚙️ Settings right from the viewer via Amplenote's native prompt: year, tags (native tag picker), top-words limit, and excluded words.

### ⚡ Improvements
- 🔒 Local-only by design: no fetches, webfonts, trackers, or third parties anywhere in the plugin.
- 🧹 Three-layer word hygiene — English filler words, Amplenote formatting vocabulary, and pre-tokenize markdown stripping — so formatting never pollutes the cloud.
- ⚡ Single-pass data collection with bounded-concurrency note fetching (one content + tasks fetch per note, shared by viewer and report).
- 🎨 Calm serif/sans type system with inline SVG icons on every card; responsive from narrow to wide screens in light and dark themes.

### 🐛 Bug Fixes
- 🐛 Multi-tag scopes no longer double-count notes carrying more than one selected tag (handles deduplicated by UUID).
- 🐛 Displayed word counts now strip markdown scaffolding (table pipes/separators, headings, bullets, code fences, HTML comments) instead of inflating "words written".
- 🐛 Year/day bucketing uses one consistent local timezone; the report filename date and time agree; writing streaks count edit-only days just like writing days do.
- 🐛 Failed report writes delete their just-created orphan note; null note content coerces to empty; empty tag entries are dropped; note-open payloads are UUID-validated.
- 🐛 Poster size cap measured in decoded bytes (10 MB as advertised); `Save report` hidden on the empty state; report headings no longer emit `style="color:undefined;"`.

### 📚 Documentation
- 📖 README rewritten with spec-compliant Installation (plugin-note metadata table) and accurate settings table.
- 🛠️ `CODE_DOCUMENTATION.md` and `DESIGN_PHILOSOPHY.md` added; full integrity audit recorded in `ds.md` with every finding resolved.
- 🔐 `SECURITY.md` updated with the integrity follow-up (UUID validation, byte cap, orphan cleanup).
- 💬 JSDoc completed on all exported functions and entry points.

### 🏗️ Infrastructure & Maintenance
- 🧱 Modular ESM codebase under `lib/` (`api/`, `constants/`, `utils/`, `features/`, `ui/`), bundled to a single IIFE via `node esbuild.js 20`.
- 🧪 Permanent Jest suite: 20 suites / 144 tests covering utilities, APIs, aggregation, the report pipeline, and the viewer template.
- ✅ ESLint and Prettier clean; GPL v3 `LICENSE` added.
