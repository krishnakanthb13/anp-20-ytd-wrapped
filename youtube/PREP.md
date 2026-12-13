# YouTube Video Preparation (PREP.md)

This document contains packaging metadata and a walkthrough script to assist in producing a video for the **YTD Wrapped Plugin** (v0.0.26) in Amplenote. Feature and setting coverage was verified against the compiled bundle (`build/ytd-wrapped.compiled.js`, 135,750 bytes) and the modular source in `lib/`.

*   **Published video:** https://youtu.be/XzKHxicAWAM
*   **Install:** https://www.amplenote.com/plugins/mHrFLdGF9JWViWTXfKcYoNLc

---

## 1. Packaging Metadata

### Title Options
*   **Option A (Clear & Direct):** How to Use the YTD Wrapped Plugin in Amplenote
*   **Option B (Benefit-driven):** Your Year in Words: Cinematic Word Cloud, Writing Heatmap & Poster in Amplenote

### Thumbnail Plan
- **Background:** Use Amplenote's dark mode color (#1E1E1E) as the solid background color.
- **Text Formatting:**
  - **"AMPLENOTE PLUGIN:"** must be uppercase, using a vibrant Amplenote blue (#007AFF) or bold accent color, aligned to the center.
  - The **YTD WRAPPED** plugin name should be placed immediately below it in stark white, extra-large, bold typography.
- **Visual/Icon:** Place the official Amplenote logo/icon in the bottom right corner of the thumbnail.

### Description

📊 COMPLETE GUIDE TO THE YTD WRAPPED PLUGIN FOR AMPLENOTE

A walkthrough of the YTD Wrapped plugin for Amplenote. In this video, we cover every card in the year-in-review dashboard — the interactive word cloud, monthly rhythm, the GitHub-style writing heatmap, your writing clock, task patterns, vocabulary growth, and more — plus the poster image and markdown report note.

Everything is computed locally on your device: no fetches, no trackers, nothing leaves your PC. Whether you journal daily, track tasks, or just want to see what your year of notes says, this walkthrough shows how to read every tile, chart, and word.

🔗 ESSENTIAL LINKS & RESOURCES
* Install YTD Wrapped: https://www.amplenote.com/plugins/mHrFLdGF9JWViWTXfKcYoNLc
* GitHub Repo: https://github.com/krishnakanthb13/anp-20-ytd-wrapped
* YouTube Walkthrough: https://youtu.be/XzKHxicAWAM
* Try Amplenote (Sign Up): https://www.amplenote.com/signup?ref=7JGSMI4H0
* Explore My Amplenote Plugins: https://krishnakanthb13.github.io/A/
* Alternative Plugins Page: https://public.amplenote.com/Y3dy91/krishna-plugins
* Browse Official Amplenote Plugins: https://www.amplenote.com/plugins
* Support My Work & Development: https://krishnakanthb13.github.io/S/

🗓️ VIDEO TIMESTAMPS
0:00 - Introduction & Overview
0:31 - Settings & Configuration
1:08 - Dashboard at a Glance: Headline Tiles
1:36 - The Word Cloud & Word Details
1:57 - Top Words, Monthly Rhythm & Month Themes
2:26 - Writing Heatmap
2:47 - Writing Clock
3:00 - Longest Notes, Tasks & Notes by Tag
3:09 - Task Patterns
3:38 - Note Anatomy, Sharing & Lifespans
3:58 - Vocabulary Growth & Word Lab
4:26 - Vault Timeline & Note Styles
4:48 - Rhythm Extras, Note Sizes & Titles and Tasks
5:03 - Bookends & Card Info Buttons
5:20 - Poster Image Download
5:37 - Save Report Note
5:57 - Wrap-Up

📊 FEATURE BREAKDOWN
SETTINGS & CONFIGURATION
* Year: Choose any year from 1900 to 2100; defaults to the current year.
* Tags Scope: Blank for all notes, or pick up to ten tags via Amplenote's native picker.
* Top Words Limit: Controls the report's word-frequency list (default 25, maximum 10,000).
* Exclude Words: Your own comma- or line-separated words layered over the built-in exclusion lists.

DASHBOARD OVERVIEW
* Story Line: One sentence: notes begun, words written, writing days, busiest month, defining word.
* Headline Tiles: Notes created, words written, unique words, writing days, tasks done and open, average words per note — with novels/pages/reading-time equivalents.

THE WORD CLOUD
* Interactive Cloud: Click any word for its detail panel — times used, busiest months, and the notes it appears in (click a note to open it).
* Month Filter & Size Slider: Scope the cloud to one month and choose how many words are rendered at once.
* Top Words List: The ranked top words with bars; click a row for the same word details.

MONTHLY RHYTHM & MONTH THEMES
* Rhythm Bars: Words per month with up/down change versus the previous month; click a bar to filter the cloud.
* Month Theme Chips: Each month's top word; click a chip to filter the cloud to that month.

WRITING HEATMAP & CLOCK
* Writing Heatmap: Words written per day across the year — months on top, weekdays on the left — with busiest day and longest streak.
* Writing Clock: A weekday-by-hour grid of when you create and edit, with your peak writing slot.

TASKS & TASK PATTERNS
* Tasks Card: Completion progress and your most task-heavy notes (click to open).
* Task Patterns: Victory points by completion month, urgent × important quadrant counts, median completion time, and repeating tasks.

NOTE INSIGHTS
* Longest Notes & Notes by Tag: Your five longest notes and how the year spreads across tags.
* Content Anatomy: Counts of images, links, table rows, code blocks, headings, list items, quotes, and footnotes.
* Sharing & Lifespans: Published/shared/archived/private donut, revisited share, median/longest lifespan.
* Vault Timeline: Notes created per year across your whole vault, current year highlighted.

VOCABULARY & WORD LAB
* Vocabulary Growth: Cumulative distinct words by month-end, showing how your active vocabulary grew.
* Word Lab: Words used exactly once, lexical diversity, longest recurring words, and top phrases.
* Note Styles, Sizes, Rhythm Extras, Titles & Tasks: Prose/list/table/code mix, length buckets, weekday profile, longest dry spell, quietest month, untitled share, top title/task words.

OUTPUTS
* Poster Image: A structured 1600×2100 pixels poster of your year, rendered locally and saved as a P-N-G (preview fallback included).
* Report Note: A markdown report — summary, monthly table, word-frequency analysis, optional embedded poster — saved with the reports tag.
* Bookends & Info Buttons: Defining word, busiest month, first and last notes of the year; every card has a small "i" button explaining how to read it on hover.

#Amplenote #PKM #NoteTaking #Productivity #YearInReview #WordCloud #OpenSource

---

## 2. Gemini 3.8 Flash TTS Director Prompt

Use this complete prompt block directly in **Google AI Studio** (Speech / Audio generation workspace) or via the **Gemini API** using `gemini-3.8-flash-tts` or `gemini-3.8-flash-lite-tts`:

```text
AUDIO PROFILE:
Voice: Professional, friendly software developer and educator; clear, neutral American accent; calm, articulate, and engaging cadence.
Accent: Crisp neutral American accent.
Pacing: Steady, moderate educational tempo; deliberate pause after feature titles; enunciate technical terms clearly without rushing.

SCENE:
Setting: Quiet recording studio, close-mic screencast narration with clean room tone and zero echo.

DIRECTOR'S NOTES:
Maintain a conversational, factual delivery without hype.
Enunciate technical acronyms as separate letters: P-N-G for the poster image format.
Say "pixels" in full, never the abbreviation.
Do not read markdown syntax, raw code brackets, or file paths aloud.
Use only the long pause tag, placed on its own line between sections, for natural pacing.

TRANSCRIPT:
Hello everyone, and welcome to this complete walkthrough of the YTD Wrapped plugin for Amplenote. If you have ever wanted a year-in-review for your notes -- the way music apps recap your listening year -- this plugin does exactly that.

<long pause>

It opens a full-screen dashboard built entirely from your own notes: your words, your writing habits, your tasks, and your themes for any year you choose. And everything is computed right here on your device. Nothing leaves your PC.

<long pause>

Let's start with settings and configuration. You change everything from inside the viewer, using Amplenote's own familiar prompt. First, the year -- any year between nineteen hundred and twenty-one hundred, defaulting to the current year. Next, tag scope: leave it blank to cover all of your notes, or pick up to ten tags. Then the top words limit, which controls how many words appear in the saved report's frequency list -- twenty-five by default, up to ten thousand. And finally, exclude words: your own list, comma or line separated, layered on top of the plugin's built-in exclusion lists.

<long pause>

Now, the dashboard itself. At the top, a one-sentence story line tells you how many notes you began this year, how many words you wrote, and across how many writing days. Below it, a row of headline tiles: notes created, words written, unique words, writing days, tasks done and still open, and your average words per note. The word tiles even translate your totals into friendlier units -- novels' worth of words, book pages, or minutes of reading aloud.

<long pause>

The centerpiece is the word cloud -- the words of your year, packed into a cinematic panel. Click any word and a detail panel opens: how many times it appears, its busiest months, and the actual notes it lives in -- click a note title to open it. A month dropdown scopes the cloud to a single month, and a size slider chooses how many words are drawn at once. Beside the cloud, the top words list ranks your most frequent words with bars; clicking a row opens the same word details.

<long pause>

Next, monthly rhythm and month themes. The rhythm bars show words written each month, with an up or down percentage compared to the previous month -- click a bar and the cloud filters to that month. The theme chips show the top word of each month; click one, and again the cloud follows you there.

<long pause>

Now let's look at when you write. The writing heatmap is a calendar grid in the style of contribution charts: months across the top, weekdays down the side, and every square a day of your year, darker as you wrote more words. Hover any day to see its count. It also calls out your busiest single day and your longest streak of consecutive writing days. Beside it, the writing clock: rows are weekdays, Monday first, columns are hours of the day. Darker means more writing. Your peak slot -- the exact weekday and hour you write most -- is highlighted.

<long pause>

Let's turn to tasks. The tasks card shows your completion progress and your most task-heavy notes; click a title to open the note. The task patterns card goes deeper: victory points earned, summed by the month each task was completed; your tasks split by urgent and important flags into four everyday quadrants -- do first, schedule, delegate, and avoid; the median time from creating a task to completing it; and how many of your tasks repeat.

<long pause>

Next, a cluster of note insights. Longest notes lists your five longest notes this year. Notes by tag shows how the year spreads across your tags. The anatomy card counts the building blocks of your notes -- images, links, table rows, code blocks, headings, list items, quotes, and footnotes. Sharing and lifespans shows a donut of published, shared, archived, and private notes, the share of notes you revisited on a later day, and how long your notes typically live from creation to last edit.

<long pause>

Now, your vocabulary itself. The vocabulary growth chart is a line climbing month by month -- cumulative distinct words -- so you can literally watch your active vocabulary grow through the year. The word lab digs deeper: hapax legomena, which simply means words you used exactly once; lexical diversity, unique words divided by total words; your longest recurring words; and your top two-word phrases. The vault timeline steps back further -- notes per year across your entire vault, with the year you're viewing highlighted.

<long pause>

A few smaller cards round out the picture. Note styles classifies each note by its dominant shape -- prose, lists, tables, or code. Note sizes buckets your notes from short flashes to epic documents. Rhythm extras shows your weekday writing profile, your longest dry spell between writing days and the day you came back, and your quietest month. Titles and tasks shows how often your notes go untitled, plus the words you reach for in titles and in task text. And bookends closes the year: your defining word, your busiest month, and the very first and last notes you created. One helpful detail: every card has a small circled i button in its top-right corner -- hover it, and a short tooltip explains how to read that card.

<long pause>

Finally, taking your year with you. Download image renders a structured poster -- sixteen hundred by twenty-one hundred pixels, saved as a P-N-G -- with your year, your headline stats, the cloud, and your monthly rhythm. If downloads are blocked, an on-page preview lets you save it manually. And Save report note writes a markdown report -- summary, monthly breakdown table, and word-frequency analysis -- into a note tagged for reports, with the poster embedded at the top if you choose. Saving with the image is the one moment anything uploads, and it goes only to your own Amplenote account.

<long pause>

That is the whole of YTD Wrapped: your year, in words and habits, computed entirely on your device. The repository link and full documentation are in the description below. Thanks for watching!
```

---

## 3. Walkthrough Script (Fact-Based & User-Focused)

### **Introduction & Overview**
> **Speaker**: "Hello everyone, and welcome to this complete walkthrough of the YTD Wrapped plugin for Amplenote. If you have ever wanted a year-in-review for your notes — the way music apps recap your listening year — this plugin does exactly that. It opens a full-screen dashboard built entirely from your own notes: your words, your writing habits, your tasks, and your themes for any year you choose. And everything is computed right here on your device. Nothing leaves your PC. (Available through the Amplenote Plugin Marketplace / repository — link in the description.)"

> **TL;DR:** YTD Wrapped turns a year of your notes into a local, interactive dashboard — plus a poster image and a markdown report note.

### **Settings & Configuration**
> **Speaker**: "Let's start with settings and configuration. You change everything from inside the viewer, using Amplenote's own familiar prompt. First, the year — any year between 1900 and 2100, defaulting to the current year. Next, tag scope: leave it blank to cover all of your notes, or pick up to ten tags. Then the top words limit, which controls how many words appear in the saved report's frequency list — 25 by default, up to 10,000. And finally, exclude words: your own list, comma or line separated, layered on top of the plugin's built-in exclusion lists."

Settings list:
- **Year** (`YTD_Year`) — current year by default; validated 1900–2100.
- **Tags** (`TagS`) — blank = all notes; native tag picker, up to 10 tags.
- **Top words limit** (`Top_Number_of_Words`) — default 25, maximum 10,000; controls the report's frequency list.
- **Exclude words** (`Exclude_Words`) — blank = none; your words are added to the built-in exclusions.

> **TL;DR:** Four settings — year, tag scope, top-words limit, and your own exclude list — all editable from the viewer's Settings button.

### **Dashboard at a Glance: Headline Tiles**
> **Speaker**: "Now, the dashboard itself. At the top, a one-sentence story line tells you how many notes you began this year, how many words you wrote, and across how many writing days. Below it, a row of headline tiles: notes created, words written, unique words, writing days, tasks done and still open, and your average words per note. The word tiles even translate your totals into friendlier units — novels' worth of words, book pages, or minutes of reading aloud."

> **TL;DR:** Story line + six headline tiles give the whole year at a glance, with humanized word-count equivalents.

### **The Word Cloud & Word Details**
> **Speaker**: "The centerpiece is the word cloud — the words of your year, packed into a cinematic panel. Click any word and a detail panel opens: how many times it appears, its busiest months, and the actual notes it lives in — click a note title to open it. A month dropdown scopes the cloud to a single month, and a size slider chooses how many words are drawn at once. Beside the cloud, the top words list ranks your most frequent words with bars; clicking a row opens the same word details."

> **TL;DR:** Click any cloud word (or top-words row) for counts, months, and clickable notes; month filter and size slider reshape the cloud live.

### **Top Words, Monthly Rhythm & Month Themes**
> **Speaker**: "Next, monthly rhythm and month themes. The rhythm bars show words written each month, with an up or down percentage compared to the previous month — click a bar and the cloud filters to that month. The theme chips show the top word of each month; click one, and again the cloud follows you there."

> **TL;DR:** Words per month with change arrows, and each month's defining word — both act as cloud filters.

### **Writing Heatmap**
> **Speaker**: "Now let's look at when you write. The writing heatmap is a calendar grid in the style of contribution charts: months across the top, weekdays down the side, and every square a day of your year, darker as you wrote more words. Hover any day to see its count. It also calls out your busiest single day and your longest streak of consecutive writing days."

> **TL;DR:** A GitHub-style calendar of words per day, with busiest day and longest streak called out.

### **Writing Clock**
> **Speaker**: "Beside it, the writing clock: rows are weekdays, Monday first, columns are hours of the day. Darker means more writing. Your peak slot — the exact weekday and hour you write most — is highlighted."

> **TL;DR:** Weekday × hour grid of writing activity, with your peak writing slot highlighted.

### **Longest Notes, Tasks & Notes by Tag**
> **Speaker**: "Let's turn to tasks. The tasks card shows your completion progress and your most task-heavy notes; click a title to open the note. Longest notes lists your five longest notes this year, and notes by tag shows how the year spreads across your tags."

> **TL;DR:** Completion progress, most-tasked and longest notes (clickable), and the year's tag spread.

### **Task Patterns**
> **Speaker**: "The task patterns card goes deeper: victory points earned, summed by the month each task was completed; your tasks split by urgent and important flags into four everyday quadrants — do first, schedule, delegate, and avoid; the median time from creating a task to completing it; and how many of your tasks repeat."

> **TL;DR:** Victory points by month, urgent × important quadrants, median completion time, repeating-task count.

### **Note Anatomy, Sharing & Lifespans**
> **Speaker**: "Next, a cluster of note insights. The anatomy card counts the building blocks of your notes — images, links, table rows, code blocks, headings, list items, quotes, and footnotes. Sharing and lifespans shows a donut of published, shared, archived, and private notes, the share of notes you revisited on a later day, and how long your notes typically live from creation to last edit."

> **TL;DR:** Structural element counts; sharing donut plus revisited share and median/longest lifespans.

### **Vocabulary Growth & Word Lab**
> **Speaker**: "Now, your vocabulary itself. The vocabulary growth chart is a line climbing month by month — cumulative distinct words — so you can literally watch your active vocabulary grow through the year. The word lab digs deeper: hapax legomena, which simply means words you used exactly once; lexical diversity, unique words divided by total words; your longest recurring words; and your top two-word phrases."

> **TL;DR:** Cumulative unique-word growth curve; word lab with once-used words, lexical diversity, longest words, and top phrases.

### **Vault Timeline & Note Styles**
> **Speaker**: "The vault timeline steps back further — notes per year across your entire vault, with the year you're viewing highlighted. A few smaller cards round out the picture. Note styles classifies each note by its dominant shape — prose, lists, tables, or code."

> **TL;DR:** All-years vault timeline; prose/list/table/code styling mix.

### **Rhythm Extras, Note Sizes & Titles and Tasks**
> **Speaker**: "Note sizes buckets your notes from short flashes to epic documents. Rhythm extras shows your weekday writing profile, your longest dry spell between writing days and the day you came back, and your quietest month. Titles and tasks shows how often your notes go untitled, plus the words you reach for in titles and in task text."

> **TL;DR:** Length buckets, weekday profile/dry spell/quietest month, untitled share and title/task vocabularies.

### **Bookends & Card Info Buttons**
> **Speaker**: "And bookends closes the year: your defining word, your busiest month, and the very first and last notes you created. One helpful detail: every card has a small circled i button in its top-right corner — hover it, and a short tooltip explains how to read that card."

> **TL;DR:** Defining word, busiest month, first/last notes; hover any card's "i" button for reading guidance.

### **Poster Image Download**
> **Speaker**: "Finally, taking your year with you. Download image renders a structured poster — 1600 by 2100 pixels, saved as a PNG — with your year, your headline stats, the cloud, and your monthly rhythm. If downloads are blocked, an on-page preview lets you save it manually."

> **TL;DR:** Locally rendered 1600×2100 poster (PNG) with preview fallback.

### **Save Report Note**
> **Speaker**: "And Save report note writes a markdown report — summary, monthly breakdown table, and word-frequency analysis — into a note tagged for reports, with the poster embedded at the top if you choose. Saving with the image is the one moment anything uploads, and it goes only to your own Amplenote account."

> **TL;DR:** Markdown report note (`-reports/-ytd-wrapper`) with optional embedded poster; the only upload is the poster you explicitly save to your own account.

### **Wrap-Up**
> **Speaker**: "That is the whole of YTD Wrapped: your year, in words and habits, computed entirely on your device. The repository link and full documentation are in the description below. Thanks for watching!"

> **TL;DR:** One command opens your year in words — explore it, download the poster, or save the report.

---

## 4. Maintainer Code Walkthrough (Optional — Separate Maintainer Video Only)

*Not part of the user-facing narration above. For a developer/maintainer audience only.*

- **Entry & bridge:** `ytd-wrapped.js` exports `appOption` (launches the full-screen viewer), `renderEmbed` (loading placeholder → dashboard HTML), and `onEmbedCall` (validated iframe actions: settings prompt, save report, open note — UUID charset-checked).
- **Modular `lib/`:** `api/` is the only layer touching `app.*`; `constants/` holds setting keys/limits; `utils/` holds word tokenization (`stripMarkdownSyntax`, markdown-aware `countWords`), local-timezone date helpers (`localYear`/`localDayKey`/`dayDiff`), shared `parseTags`, and bounded `mapWithConcurrency`; `features/` holds settings resolution, the shared `noteRecords` fetcher, `collectYearData`/`yearStats` aggregators, and the markdown report pipeline; `ui/viewerTemplate.js` renders the dashboard, client cloud script, and canvas poster.
- **Data integrity invariants:** note handles deduplicated by UUID after multi-tag fetches; viewer and report share one fetch/normalization layer (concurrency 6, per-note `Promise.allSettled` isolation); streaks derive from the same writing-day set as `writingDays`; failed report writes delete the orphan note via `app.deleteNote`.
- **Word hygiene:** three layers — English stopwords, Amplenote formatting vocabulary, and pre-tokenize syntax stripping — plus the user's Exclude Words merged on top; counters are null-prototype objects so words like "constructor" count correctly.
- **Privacy/security:** no `fetch`/XHR/WebSocket/storage in `lib/`; all note strings reach HTML via `escapeHtml`/`textContent` with script-escaped JSON payloads; the sole upload path is the explicit poster-save via `attachMedia` (decoded-byte cap 10 MB).
- **Build & tests:** `node esbuild.js 20` produces the IIFE bundle `build/ytd-wrapped.compiled.js` (135,750 bytes); Jest suite `test/` — 20 suites / 144 tests; ESLint/Prettier clean. See `CODE_DOCUMENTATION.md`, `DESIGN_PHILOSOPHY.md`, `SECURITY.md`, and the audit in `ds.md`.
