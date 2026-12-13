# Social Media Drafts

## Released: YTD Wrapped v0.0.26

### LinkedIn

```text
Released: YTD Wrapped v0.0.26 🚀

Your notes already tell the story of your year — I built a plugin that shows it to you.

YTD Wrapped turns any year of your Amplenote notes into a full-screen, local year-in-review dashboard: a cinematic word cloud you can click, explore by month, and resize, a GitHub-style writing heatmap, a writing clock that reveals when you actually write, monthly rhythm and month-theme words, task patterns (victory points, the Eisenhower quadrant, median completion times), vocabulary growth, longest notes, sharing habits — 26 info cards in all, each with a small "i" button explaining how to read it.

And when you're ready to keep it: a downloadable poster image of your year, and a markdown report note (tagged -reports/-ytd-wrapper) with the poster embedded at the top.

Everything is computed on your device. No fetches, no webfonts, no trackers, no third parties. Your words stay yours — the only upload path is the poster you explicitly save into your own Amplenote account.

This release also went through a full integrity audit: multi-tag double-counting fixed, word counts now ignore markdown scaffolding, timezone-consistent writing streaks and heatmaps, a hardened report pipeline with orphan-note cleanup — all locked in with 144 automated tests.

Open source under GPL v3:
https://github.com/krishnakanthb13/anp-20-ytd-wrapped
Watch the walkthrough: https://youtu.be/XzKHxicAWAM
Install on Amplenote: https://www.amplenote.com/plugins/mHrFLdGF9JWViWTXfKcYoNLc

#OpenSource #Dev #Update #Amplenote #PKM #NoteTaking #Productivity
```

### Twitter/X

```text
🚀 Released: YTD Wrapped v0.0.26 — a full-screen, fully local year-in-review for Amplenote: word cloud, writing heatmap, writing clock & poster. Nothing leaves your device. 🎬 https://youtu.be/XzKHxicAWAM 💻 https://github.com/krishnakanthb13/anp-20-ytd-wrapped #Amplenote #PKM
```

### Bluesky

```text
🚀 Released: YTD Wrapped v0.0.26 for Amplenote — your year in words: interactive word cloud, GitHub-style writing heatmap, writing clock, task patterns & a downloadable poster. Fully local. 🎬 https://youtu.be/XzKHxicAWAM 💻 github.com/krishnakanthb13/anp-20-ytd-wrapped #Amplenote #PKM
```

### Mastodon

```text
🚀 Released: YTD Wrapped v0.0.26 for Amplenote — a full-screen year-in-review dashboard.

Your year in a word cloud (click a word, filter by month), a GitHub-style writing heatmap, a writing clock showing when you write, task patterns, vocabulary growth — plus a poster and a markdown report note.

All computed on-device: no fetches, no trackers, nothing leaves your PC.

🎬 https://youtu.be/XzKHxicAWAM
https://github.com/krishnakanthb13/anp-20-ytd-wrapped

#Amplenote #PKM #NoteTaking #OpenSource
```

### Reddit

**Suggested title:** I built a fully local "Spotify Wrapped" for my notes — cinematic word cloud, writing heatmap, and a downloadable poster, with zero network calls

**Suggested subreddits:** r/Amplenote, r/NoteTaking, r/PKM, r/Productivity, r/javascript, r/SideProject

**Post:**

Every December I see people post their Spotify Wrapped — and every December I wish my notes had something like it. So I built one: **YTD Wrapped**, an Amplenote plugin that turns any year of your notes into a full-screen dashboard.

**What you actually see**

- A cinematic word cloud of your year. Click any word and you get its counts, its best months, and the notes it appears in (click through to open the note). A month dropdown re-scopes everything, and clicking a month-themed chip in the rhythm chart filters the cloud to that month's vocabulary.
- A GitHub-style writing heatmap — months across the top, weekdays down the side, darker squares on heavy writing days — plus your longest writing streak and busiest day.
- A writing clock: weekday × hour grid showing *when* you write, with your peak slot called out.
- Task patterns most note apps never show: victory points by completion month, an Eisenhower quadrant (urgent × important), median time from task creation to done, and repeating-task counts.
- The reflective stuff: vocabulary growth curve, hapax legomena (words used exactly once), lexical diversity, your longest words, top phrases, note styles (prose/list/table/code-heavy), sharing split, note lifespans, driest spell and your comeback day, and a vault timeline across all years.

Every card has a little ⓘ button explaining how to read it, because a heatmap of "words written per day" deserves a legend.

**Two outputs:** a downloadable poster image of your year (1600×2100 PNG, rendered on-device), and a markdown report note — summary, monthly table, word-frequency analysis — tagged `-reports/-ytd-wrapper`, poster embedded at the top if you want it.

**The interesting constraint: local-only.** I wanted *zero* network calls — no fetches, no webfonts, no trackers. That shaped everything: one pass over the year's notes with bounded-concurrency fetching (6 at a time, failures isolated per note), a 10,000-word pool for the cloud but only 500 rendered live so the spiral layout stays responsive on modest hardware, and word hygiene in three layers (stopwords, Amplenote's own formatting vocabulary like `cycleColor` tokens, and stripping markdown syntax before tokenizing) so your cloud shows words, not markup.

The integrity audit was the humbling part: multi-tag scopes double-counted notes, word counts were counting table pipes as words, and the writing streak disagreed with the writing-days count near timezone boundaries. All fixed, all locked in with 144 Jest tests.

Open source under GPL v3 if you want to poke at it: https://github.com/krishnakanthb13/anp-20-ytd-wrapped — install it straight from Amplenote (https://www.amplenote.com/plugins/mHrFLdGF9JWViWTXfKcYoNLc), and there's a full walkthrough video here: https://youtu.be/XzKHxicAWAM

Curious what others would want in a year-in-review: just the words, or the habits too (clock, streaks, task patterns)?
