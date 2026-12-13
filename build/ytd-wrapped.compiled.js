(() => {
// anp-20-ytd-wrapped/lib/constants/defaults.js
var SETTING_KEYS = {
  YEAR: "YTD_Year",
  TOP_WORDS: "Top_Number_of_Words",
  TAGS: "TagS",
  EXCLUDE_WORDS: "Exclude_Words"
};
var EMBED_ACTIONS = {
  OPEN_SETTINGS_PROMPT: "openSettingsPrompt",
  SAVE_REPORT: "saveReport",
  OPEN_NOTE: "openNote"
};
var DEFAULT_CLOUD_WORDS = 80;
var MAX_CLOUD_WORDS = 1e4;
var MAX_CLOUD_RENDER_WORDS = 500;
var MAX_TOP_WORDS_SETTING = 1e4;
var CLOUD_DETAIL_NOTE_LIMIT = 6;
var CLOUD_DETAIL_WORD_LIMIT = MAX_CLOUD_WORDS;
var DEFAULT_TOP_WORDS = 25;
var TAG_INPUT_LIMIT = 10;
var VAULT_GROUP = "^vault";
var REPORT_TAG = "-reports/-ytd-wrapper";
var MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
var PROMPT_TITLE = "Update the parameters!";
var PROMPT_LABEL_YEAR = "Update Year for YTD Wrapper / Annual Reviewer";
var PROMPT_LABEL_TOP_WORDS = "Limit Number - List of Top Words Trend";
var PROMPT_LABEL_TAGS = "Select any Particular Tag/s. (Leave it blank for All Tags).";
var PROMPT_LABEL_EXCLUDE_WORDS = "Exclude Words (paragraph \u2014 comma or line separated, blank = none)";
var PROMPT_PLACEHOLDER_EXCLUDE_WORDS = "e.g. names, code words, urls you don't want in the cloud";
var MAX_IMAGE_BYTES = 10 * 1024 * 1024;

// anp-20-ytd-wrapped/lib/api/settingsApi.js
async function getExistingSettings(app) {
  const [existingYear, existingTopWords, existingTags, existingExcludeWords] = await Promise.all([
    app.settings[SETTING_KEYS.YEAR],
    app.settings[SETTING_KEYS.TOP_WORDS],
    app.settings[SETTING_KEYS.TAGS],
    app.settings[SETTING_KEYS.EXCLUDE_WORDS]
  ]);
  return { existingYear, existingTopWords, existingTags, existingExcludeWords };
}
async function promptForViewerSettings(app, { existingYear, existingTopWords, existingTags, existingExcludeWords }) {
  const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
  const result = await app.prompt(PROMPT_TITLE, {
    inputs: [
      { label: PROMPT_LABEL_YEAR, type: "string", value: existingYear || currentYear },
      { label: PROMPT_LABEL_TAGS, type: "tags", limit: TAG_INPUT_LIMIT, value: existingTags || "" },
      { label: PROMPT_LABEL_TOP_WORDS, type: "string", value: existingTopWords || DEFAULT_TOP_WORDS },
      { label: PROMPT_LABEL_EXCLUDE_WORDS, type: "text", placeholder: PROMPT_PLACEHOLDER_EXCLUDE_WORDS, value: existingExcludeWords || "" }
    ]
  });
  if (!result) return null;
  const [zYear, tagNames, topWords, excludeWords] = result;
  return {
    zYear: parseInt(zYear, 10),
    tagNames,
    topWords: parseInt(topWords, 10),
    excludeWords: excludeWords || ""
  };
}
async function saveSettings(app, { zYear, topWords, tagNames, excludeWords }) {
  await app.setSetting(SETTING_KEYS.YEAR, zYear);
  await app.setSetting(SETTING_KEYS.TOP_WORDS, topWords);
  await app.setSetting(SETTING_KEYS.TAGS, tagNames || "");
  if (excludeWords !== void 0) {
    await app.setSetting(SETTING_KEYS.EXCLUDE_WORDS, excludeWords || "");
  }
}
function alert(app, message) {
  app.alert(message);
}
function getPluginSettingsUrl(app) {
  return `https://www.amplenote.com/account/plugins/${app.context?.pluginUUID}`;
}

// anp-20-ytd-wrapped/lib/api/viewerApi.js
async function openFullscreenViewer(app) {
  await app.openEmbed();
  if (app.context && app.context.pluginUUID) {
    try {
      await app.navigate("https://www.amplenote.com/notes/plugins/" + app.context.pluginUUID);
    } catch (navErr) {
      console.warn("[YTDWrapped] Optional navigation warning:", navErr);
    }
  }
}
async function getStyleProperties(app) {
  try {
    if (app.context && typeof app.context.getStyleProperties === "function") {
      return await app.context.getStyleProperties() || "";
    }
  } catch (err) {
    console.warn("[YTDWrapped] getStyleProperties unavailable:", err);
  }
  return "";
}
function setEmbedLoadingHtml(app, html) {
  if (app.context && typeof app.context.setEmbedHTML === "function") {
    app.context.setEmbedHTML(html);
  }
}
async function rerenderEmbed(app) {
  if (app.context && typeof app.context.renderEmbed === "function") {
    await app.context.renderEmbed();
  }
}

// anp-20-ytd-wrapped/lib/features/launcher.js
async function launchYtdViewer(app) {
  try {
    await openFullscreenViewer(app);
  } catch (error) {
    console.error("[YTDWrapped] Could not open viewer:", error);
    alert(app, `Could not open the year-end viewer: ${error.message}`);
  }
}

// anp-20-ytd-wrapped/lib/utils/htmlUtils.js
function escapeHtml(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function formatNumber(n) {
  return Number(n || 0).toLocaleString("en-US");
}

// anp-20-ytd-wrapped/lib/ui/viewerTemplate.js
var PALETTE_LIGHT = ["#c2571b", "#2e7d6b", "#5b4bc4", "#b01e5a", "#1976a8", "#7a9e1f", "#8a5a12", "#10655f"];
var PALETTE_DARK = ["#ff9e57", "#5fd3b3", "#a99cff", "#ff7fb0", "#6fc3ff", "#b5d95f", "#ffc46b", "#5fd0c5"];
var ICON_PATHS = {
  note: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h6M9 17h6"/>',
  pages: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8M16 17H8M10 9H8"/>',
  type: '<path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  calendarCheck: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>',
  checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  sigma: '<path d="M18 4H6l6 8-6 8h12"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  trending: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1" fill="currentColor" stroke="none"/>',
  bookmark: '<path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/><path d="M1 14h6M9 8h6M17 16h6"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/>',
  shapes: '<rect x="3" y="3" width="9" height="9" rx="2"/><circle cx="16.5" cy="16.5" r="4.5"/><path d="M7.5 12v9M3 16.5h9"/>',
  layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>'
};
function infoBtn(text) {
  return `<button type="button" class="info-btn" data-tip="${escapeHtml(text)}" aria-label="About this card">i</button>`;
}
function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON_PATHS[name] || ""}</svg>`;
}
function fmtDate(iso) {
  return iso ? String(iso).slice(0, 10) : "";
}
function buildStoryLine(data) {
  const parts = [];
  parts.push(
    `In ${data.year} you began ${formatNumber(data.totalStats.notesCreated)} notes and wrote ${formatNumber(data.totalStats.totalWords)} words across ${formatNumber(data.writingDays)} writing days.`
  );
  if (data.busiestMonth && data.busiestMonth.wordCount > 0) {
    parts.push(
      `Your busiest month was ${data.busiestMonth.name} (${formatNumber(data.busiestMonth.wordCount)} words).`
    );
  }
  if (data.dominantWord) {
    parts.push(
      `The word that defined your year: \u201C${data.dominantWord.word}\u201D \u2014 used ${formatNumber(data.dominantWord.count)} times.`
    );
  }
  return parts.join(" ");
}
function buildViewerHtml({ data, styleProperties, theme = "light" }) {
  const isDark = theme === "dark";
  const PALETTE = isDark ? PALETTE_DARK : PALETTE_LIGHT;
  const isEmpty = data.totalNotes === 0;
  const maxMonthWords = Math.max(1, ...data.monthlyStats.map((s) => s.wordCount));
  const maxTagCount = Math.max(1, ...data.tagBreakdown.map((t) => t.count));
  const monthlyBars = data.monthlyStats.map((stats, i) => {
    const heightPct = Math.round(stats.wordCount / maxMonthWords * 100);
    const prevWords = i > 0 ? data.monthlyStats[i - 1].wordCount : 0;
    let deltaHtml = `<span class="bar-delta" aria-hidden="true"></span>`;
    let deltaTitle = "";
    if (i > 0 && prevWords > 0 && stats.wordCount > 0) {
      const pct = Math.round((stats.wordCount - prevWords) / prevWords * 100);
      const arrow = pct > 0 ? "\u25B2" : pct < 0 ? "\u25BC" : "\u25CF";
      deltaHtml = `<span class="bar-delta ${pct > 0 ? "delta-up" : pct < 0 ? "delta-down" : ""}">${arrow}${Math.abs(pct)}%</span>`;
      deltaTitle = `, ${arrow}${Math.abs(pct)}% vs last month`;
    }
    return `<button type="button" class="bar-wrap js-month-bar" data-month="${i}" aria-pressed="false" title="${escapeHtml(MONTH_NAMES[i])}: ${formatNumber(stats.wordCount)} words, ${formatNumber(stats.notesCreated)} notes created, ${formatNumber(stats.notesUpdated)} updated${deltaTitle}">
      <span class="bar-stage">
        <span class="bar" style="height:${stats.wordCount ? Math.max(heightPct, 3) : 0}%; background:${PALETTE[i % PALETTE.length]}">${stats.wordCount ? `<span class="bar-value">${formatNumber(stats.wordCount)}</span>` : ""}</span>
      </span>
      <span class="bar-axis">
        <span class="bar-label">${escapeHtml(MONTH_NAMES[i].slice(0, 3))}</span>
        ${deltaHtml}
      </span>
    </button>`;
  }).join("");
  const monthThemes = data.monthlyTopWord.map(
    (word, i) => word ? `<button type="button" class="chip js-month-bar" data-month="${i}" aria-pressed="false"><span class="chip-month">${escapeHtml(MONTH_NAMES[i].slice(0, 3))}</span><span class="chip-sep" aria-hidden="true">\xB7</span><span>${escapeHtml(word)}</span></button>` : ""
  ).join("");
  const longestList = data.longestNotes.map(
    (n) => `<li class="note-item"><button type="button" class="link-btn js-open-note" data-uuid="${escapeHtml(n.uuid)}">${escapeHtml(n.name)}</button><span class="note-meta">${formatNumber(n.wordCount)} words \xB7 ${fmtDate(n.created)}</span></li>`
  ).join("");
  const taskedList = data.mostTaskedNotes.slice(0, 3).map(
    (n) => `<li class="note-item"><button type="button" class="link-btn js-open-note" data-uuid="${escapeHtml(n.uuid)}">${escapeHtml(n.name)}</button><span class="note-meta">${formatNumber(n.taskTotal)} ${n.taskTotal === 1 ? "task" : "tasks"} \xB7 ${formatNumber(n.tasksDone)} done \xB7 ${formatNumber(n.tasksOpen)} open</span></li>`
  ).join("");
  const tagList = data.tagBreakdown.map(
    (t) => `<li><span class="tag-name">${escapeHtml(t.tag)}</span><span class="tag-bar-track"><span class="tag-bar" style="width:${Math.round(t.count / maxTagCount * 100)}%"></span></span><span class="bar-count">${formatNumber(t.count)}</span></li>`
  ).join("");
  const taskDonePct = data.totalStats.totalTasks ? Math.round(data.totalStats.tasksDone / data.totalStats.totalTasks * 100) : 0;
  const maxTopCount = Math.max(1, ...data.reportTopWords.map((w) => w.count));
  const topWordsList = data.reportTopWords.slice(0, 10).map(
    (w, i) => `<button type="button" class="topword-row js-top-word" data-word="${escapeHtml(w.word)}"><span class="tw-rank">${i + 1}</span><span class="tw-word">${escapeHtml(w.word)}</span><span class="tw-track"><span class="tw-bar" style="width:${Math.round(w.count / maxTopCount * 100)}%"></span></span><span class="tw-count">${formatNumber(w.count)}</span></button>`
  ).join("") || `<p class="muted">No words yet.</p>`;
  const bookendRows = [
    data.dominantWord ? `<div class="def-row"><span class="def-label">Defining word</span><span class="def-value">${escapeHtml(data.dominantWord.word)} \xD7${formatNumber(data.dominantWord.count)}</span></div>` : "",
    data.busiestMonth && data.busiestMonth.wordCount > 0 ? `<div class="def-row"><span class="def-label">Busiest month</span><span class="def-value">${escapeHtml(data.busiestMonth.name)} \xB7 ${formatNumber(data.busiestMonth.wordCount)} words</span></div>` : "",
    data.firstNote ? `<div class="def-row"><span class="def-label">First note</span><span class="def-value"><button type="button" class="link-btn js-open-note" data-uuid="${escapeHtml(data.firstNote.uuid)}">${escapeHtml(data.firstNote.name)}</button> <span class="muted">${fmtDate(data.firstNote.created)}</span></span></div>` : "",
    data.lastNote ? `<div class="def-row"><span class="def-label">Last note</span><span class="def-value"><button type="button" class="link-btn js-open-note" data-uuid="${escapeHtml(data.lastNote.uuid)}">${escapeHtml(data.lastNote.name)}</button> <span class="muted">${fmtDate(data.lastNote.created)}</span></span></div>` : ""
  ].join("");
  const monthOptions = [`<option value="-1">All months</option>`].concat(MONTH_NAMES.map((m, i) => `<option value="${i}">${escapeHtml(m)}</option>`)).join("");
  const daily = data.dailyWordCounts || {};
  const accentRgb = isDark ? "224,123,57" : "194,87,27";
  const maxDayWords = Math.max(1, ...Object.values(daily));
  const yearStart = new Date(data.year, 0, 1);
  const startOffset = yearStart.getDay();
  const daysInYear = Math.round((new Date(data.year, 11, 31) - yearStart) / 864e5) + 1;
  const totalWeeks = Math.floor((startOffset + daysInYear - 1) / 7) + 1;
  const heatCells = [];
  MONTH_NAMES.forEach((name, m) => {
    const dayIndex = Math.round((new Date(data.year, m, 1) - yearStart) / 864e5);
    const weekCol = Math.floor((startOffset + dayIndex) / 7) + 2;
    heatCells.push(`<span class="hm-month" style="grid-column:${weekCol};grid-row:1" aria-hidden="true">${name.slice(0, 3)}</span>`);
  });
  [1, 3, 5].forEach((weekday) => {
    const label = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][weekday];
    heatCells.push(`<span class="hm-weekday" style="grid-column:1;grid-row:${weekday + 2}" aria-hidden="true">${label}</span>`);
  });
  const cursor = new Date(data.year, 0, 1);
  while (cursor.getFullYear() === data.year) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
    const dayWords = daily[key] || 0;
    const dayLabel = `${MONTH_NAMES[cursor.getMonth()]} ${cursor.getDate()}: ${dayWords ? `${formatNumber(dayWords)} words` : "no writing"}`;
    const dayIndex = Math.round((cursor - yearStart) / 864e5);
    const weekCol = Math.floor((startOffset + dayIndex) / 7) + 2;
    const bgStyle = dayWords ? `background:rgba(${accentRgb},${(0.22 + 0.78 * Math.sqrt(dayWords / maxDayWords)).toFixed(2)});` : "";
    heatCells.push(`<span class="hm-cell" title="${dayLabel}" style="grid-column:${weekCol};grid-row:${cursor.getDay() + 2};${bgStyle}"></span>`);
    cursor.setDate(cursor.getDate() + 1);
  }
  const heatmapHtml = `<div class="heatmap-scroll"><div class="heatmap" style="grid-template-columns:28px repeat(${totalWeeks},minmax(10px,1fr));min-width:${28 + totalWeeks * 13}px" role="img" aria-label="Writing heatmap for ${escapeHtml(data.year)}: ${formatNumber(data.writingDays)} writing days, busiest day ${data.busiestDay ? escapeHtml(fmtDate(data.busiestDay.date)) : "none"}">${heatCells.join("")}</div></div>
  <div class="heatmap-legend"><span class="legend-scale"><span>Less</span><span class="hm-cell hm-legend"></span>${[0.25, 0.5, 0.75, 1].map((a) => `<span class="hm-cell hm-legend" style="background:rgba(${accentRgb},${a})"></span>`).join("")}<span>More</span></span><span class="legend-highlights"><span>${icon("flame")}Longest streak: <strong>${formatNumber(data.longestStreakDays || 0)} days</strong></span>${data.busiestDay ? `<span>Busiest day: <strong>${escapeHtml(fmtDate(data.busiestDay.date))}</strong> \xB7 ${formatNumber(data.busiestDay.wordCount)} words</span>` : ""}</span></div>`;
  const equivStrip = data.totalStats.totalWords > 0 ? `<div class="equiv-strip">
    <span class="equiv-item">${icon("book")}<span><strong>${(data.totalStats.totalWords / 8e4).toFixed(1)}</strong> average novels worth of words</span></span>
    <span class="equiv-item">${icon("pages")}<span><strong>${formatNumber(Math.round(data.totalStats.totalWords / 350))}</strong> book pages at ~350 words a page</span></span>
    <span class="equiv-item">${icon("clock")}<span><strong>${formatNumber(Math.round(data.totalStats.totalWords / 150))}</strong> minutes to read aloud</span></span>
  </div>` : "";
  const CLOCK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const CLOCK_DAY_FULL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const clockGrid = data.writeClock || [];
  const maxClockEvents = Math.max(1, ...clockGrid.flat());
  const clockCells = [];
  [0, 6, 12, 18].forEach((hour) => {
    clockCells.push(`<span class="hm-month" style="grid-column:${hour + 2};grid-row:1" aria-hidden="true">${String(hour).padStart(2, "0")}</span>`);
  });
  CLOCK_DAYS.forEach((dayName, weekday) => {
    clockCells.push(`<span class="clock-day" style="grid-column:1;grid-row:${weekday + 2}" aria-hidden="true">${dayName}</span>`);
    for (let hour = 0; hour < 24; hour++) {
      const events = (clockGrid[weekday] || [])[hour] || 0;
      const bg = events ? `background:rgba(${accentRgb},${(0.22 + 0.78 * Math.sqrt(events / maxClockEvents)).toFixed(2)});` : "";
      clockCells.push(`<span class="clock-cell" title="${dayName} ${String(hour).padStart(2, "0")}:00 \u2014 ${events} writing ${events === 1 ? "event" : "events"}" style="grid-column:${hour + 2};grid-row:${weekday + 2};${bg}"></span>`);
    }
  });
  const clockHtml = `<div class="heatmap-scroll"><div class="clock-grid" style="grid-template-columns:32px repeat(24,minmax(14px,1fr));min-width:420px" role="img" aria-label="Writing clock for ${escapeHtml(data.year)}${data.busiestWriteSlot ? `: busiest ${CLOCK_DAY_FULL[data.busiestWriteSlot.weekday]} at ${String(data.busiestWriteSlot.hour).padStart(2, "0")}:00` : ""}">${clockCells.join("")}</div></div>
  <div class="heatmap-legend"><span class="legend-scale"><span>Less</span><span class="clock-cell hm-legend"></span>${[0.25, 0.5, 0.75, 1].map((a) => `<span class="clock-cell hm-legend" style="background:rgba(${accentRgb},${a})"></span>`).join("")}<span>More</span></span>${data.busiestWriteSlot ? `<span class="legend-highlights"><span>Peak: <strong>${CLOCK_DAY_FULL[data.busiestWriteSlot.weekday]}s ~${String(data.busiestWriteSlot.hour).padStart(2, "0")}:00</strong> (${formatNumber(data.busiestWriteSlot.events)} events)</span></span>` : ""}</div>`;
  const fmtVictory = (v) => Number.isInteger(v) ? formatNumber(v) : Number(v).toFixed(1);
  const maxVictory = Math.max(1, ...data.victoryByMonth);
  const victoryBars = data.victoryByMonth.map((v, i) => `<div class="bar-wrap bar-static" title="${MONTH_NAMES[i]}: ${fmtVictory(v)} victory points"><span class="bar-stage"><span class="bar" style="height:${v ? Math.max(Math.round(v / maxVictory * 100), 3) : 0}%; background:${PALETTE[i % PALETTE.length]}">${v ? `<span class="bar-value">${fmtVictory(v)}</span>` : ""}</span></span><span class="bar-axis"><span class="bar-label">${MONTH_NAMES[i].slice(0, 3)}</span></span></div>`).join("");
  const quad = data.taskQuadrant;
  const taskPatternsHtml = data.totalStats.totalTasks > 0 ? `
    <div class="bars bars-compact">${victoryBars}</div>
    <div class="quad-grid">
      <div class="quad-cell quad-do"><div class="quad-num">${formatNumber(quad.doFirst)}</div><div class="quad-label">Do first \xB7 urgent + important</div></div>
      <div class="quad-cell quad-schedule"><div class="quad-num">${formatNumber(quad.schedule)}</div><div class="quad-label">Schedule \xB7 important</div></div>
      <div class="quad-cell quad-delegate"><div class="quad-num">${formatNumber(quad.delegate)}</div><div class="quad-label">Delegate \xB7 urgent</div></div>
      <div class="quad-cell quad-avoid"><div class="quad-num">${formatNumber(quad.avoid)}</div><div class="quad-label">Avoid \xB7 neither</div></div>
    </div>
    <div class="equiv-strip">
      <span class="equiv-item">${icon("trophy")}<span><strong>${fmtVictory(data.victoryTotal)}</strong> victory points earned</span></span>
      <span class="equiv-item">${icon("clock")}<span>Median completion: <strong>${data.medianCompletionDays == null ? "\u2014" : `${formatNumber(data.medianCompletionDays)} days`}</strong></span></span>
      <span class="equiv-item">${icon("repeat")}<span><strong>${formatNumber(data.repeatingTasks)}</strong> repeating tasks</span></span>
    </div>` : `<p class="muted">No tasks in this year's notes yet.</p>`;
  const anatomy = data.contentAnatomy || {};
  const anatomyItems = [["Images", anatomy.images], ["Links", anatomy.links], ["Table rows", anatomy.tableRows], ["Code blocks", anatomy.codeBlocks], ["Headings", anatomy.headings], ["List items", anatomy.listItems], ["Quotes", anatomy.quotes], ["Footnotes", anatomy.footnotes]].filter(([, v]) => v > 0);
  const maxAnatomy = Math.max(1, ...anatomyItems.map(([, v]) => v));
  const anatomyHtml = anatomyItems.length ? `<ul class="mini-bar-list">${anatomyItems.map(([label, v]) => `<li><span class="tag-name">${label}</span><span class="tag-bar-track"><span class="tag-bar" style="width:${Math.round(v / maxAnatomy * 100)}%"></span></span><span class="bar-count">${formatNumber(v)}</span></li>`).join("")}</ul>` : `<p class="muted">No structured content counted.</p>`;
  const sharingSegs = [
    { label: "Published", value: data.sharing.published, color: isDark ? "#5fd3b3" : "#2e7d6b" },
    { label: "Shared", value: data.sharing.shared, color: isDark ? "#6fc3ff" : "#1976a8" },
    { label: "Archived", value: data.sharing.archived, color: "#a8997f" },
    { label: "Private", value: data.sharing.private, color: isDark ? "#8a7a5c" : "#b3a284" }
  ];
  const sharingTotal = data.totalNotes || 1;
  const segDonut = (segs, total, centerTop, centerBottom, ariaLabel) => {
    const CIRC = 2 * Math.PI * 34;
    let offset = 0;
    const parts = segs.filter((s) => s.value > 0).map((s) => {
      const dash = s.value / total * CIRC;
      const part = `<circle cx="45" cy="45" r="34" fill="none" stroke="${s.color}" stroke-width="11" stroke-dasharray="${dash.toFixed(1)} ${(CIRC - dash).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90 45 45)"/>`;
      offset += dash;
      return part;
    }).join("");
    return `<svg class="donut" viewBox="0 0 90 90" role="img" aria-label="${ariaLabel}"><circle cx="45" cy="45" r="34" fill="none" class="donut-track" stroke-width="11"/>${parts}<text x="45" y="44" text-anchor="middle" class="donut-num">${centerTop}</text><text x="45" y="59" text-anchor="middle" class="donut-label">${centerBottom}</text></svg>`;
  };
  const sharingLegend = sharingSegs.filter((s) => s.value > 0).map((s) => `<div class="def-row"><span><span class="dot" style="background:${s.color}"></span>${s.label}</span><span class="def-value">${formatNumber(s.value)} \xB7 ${Math.round(s.value / sharingTotal * 100)}%</span></div>`).join("");
  const sharingHtml = `<div class="sharing-flex">
    ${segDonut(sharingSegs, sharingTotal, formatNumber(data.totalNotes), "notes", `Note sharing breakdown for ${escapeHtml(data.year)}`)}
    <div class="sharing-legend">${sharingLegend}
      <div class="def-row"><span class="def-label">Revisited later</span><span class="def-value">${formatNumber(data.revisitedNotes)} (${data.totalNotes ? Math.round(data.revisitedNotes / data.totalNotes * 100) : 0}%)</span></div>
      <div class="def-row"><span class="def-label">Median lifespan</span><span class="def-value">${data.medianLifespanDays == null ? "\u2014" : `${formatNumber(data.medianLifespanDays)} days`} <span class="muted">\xB7 longest ${formatNumber(data.maxLifespanDays)}d</span></span></div>
    </div>
  </div>`;
  const fmtCompact = (v) => v >= 1e3 ? `${(v / 1e3).toFixed(1).replace(/\.0$/, "")}k` : String(v);
  const maxCumUnique = Math.max(1, ...data.cumUniqueByMonth);
  const vocabBars = data.cumUniqueByMonth.map((v, i) => `<div class="bar-wrap bar-static" title="${MONTH_NAMES[i]}: ${formatNumber(v)} cumulative unique words"><span class="bar-stage"><span class="bar" style="height:${v ? Math.max(Math.round(v / maxCumUnique * 100), 3) : 0}%; background:${PALETTE[i % PALETTE.length]}">${v ? `<span class="bar-value">${fmtCompact(v)}</span>` : ""}</span></span><span class="bar-axis"><span class="bar-label">${MONTH_NAMES[i].slice(0, 3)}</span></span></div>`).join("");
  const vocabHtml = `<div class="bars bars-mid">${vocabBars}</div><p class="muted" style="margin:12px 0 0">Distinct words you had used by the end of each month. Final vocabulary: <strong>${formatNumber(data.uniqueWords)}</strong> words.</p>`;
  const diversityPct = data.totalTokens ? Math.round(data.uniqueWords / data.totalTokens * 1e3) / 10 : 0;
  const hapaxPct = data.uniqueWords ? Math.round(data.hapaxCount / data.uniqueWords * 1e3) / 10 : 0;
  const longestRows = data.longestWords.map((w) => `<div class="def-row"><span class="def-value" style="text-align:left">${escapeHtml(w.word)}</span><span class="muted">\xD7${formatNumber(w.count)}</span></div>`).join("");
  const bigramChips = data.topBigrams.map((b) => `<span class="chip">${escapeHtml(b.phrase)} <span class="muted">\xD7${formatNumber(b.count)}</span></span>`).join("");
  const wordLabHtml = `
    <div class="def-row"><span class="def-label">Hapax \xB7 used once</span><span class="def-value">${formatNumber(data.hapaxCount)} <span class="muted">(${hapaxPct}%)</span></span></div>
    <div class="def-row"><span class="def-label">Lexical diversity</span><span class="def-value">${diversityPct}% <span class="muted">unique / total</span></span></div>
    ${longestRows ? `<p class="muted" style="margin:12px 0 4px">Longest words (3+ uses)</p>${longestRows}` : ""}
    ${bigramChips ? `<p class="muted" style="margin:12px 0 6px">Top phrases</p><div class="chips" style="margin-top:0">${bigramChips}</div>` : ""}`;
  const maxVaultYear = Math.max(1, ...data.vaultYears.map((v) => v.count));
  const vaultBars = data.vaultYears.map((v) => `<div class="bar-wrap bar-static" title="${v.year}: ${formatNumber(v.count)} notes"><span class="bar-stage"><span class="bar" style="height:${Math.max(Math.round(v.count / maxVaultYear * 100), 3)}%; background:${v.year === data.year ? isDark ? "#e07b39" : "#c2571b" : isDark ? "rgba(184,171,148,.42)" : "rgba(111,99,83,.38)"}"><span class="bar-value">${formatNumber(v.count)}</span></span></span><span class="bar-axis"><span class="bar-label">${v.year}</span></span></div>`).join("");
  const vaultHtml = `<div class="scroll-x"><div class="bars bars-mid" style="min-width:${data.vaultYears.length * 52}px">${vaultBars}</div></div><p class="muted" style="margin:12px 0 0">${formatNumber(data.vaultYears.reduce((s, v) => s + v.count, 0))} notes in scope${data.tagsArray.length ? ` for tags: ${escapeHtml(data.tagsArray.join(", "))}` : ""} \xB7 highlighted year is <strong>${escapeHtml(data.year)}</strong>.</p>`;
  const stylesSegs = [
    { label: "Prose-heavy", value: data.noteStyles.Prose, color: isDark ? "#5fd3b3" : "#2e7d6b" },
    { label: "List-heavy", value: data.noteStyles.Lists, color: isDark ? "#a99cff" : "#5b4bc4" },
    { label: "Table-heavy", value: data.noteStyles.Tables, color: isDark ? "#ff7fb0" : "#b01e5a" },
    { label: "Code-heavy", value: data.noteStyles.Code, color: isDark ? "#6fc3ff" : "#1976a8" }
  ];
  const stylesTotal = data.totalNotes || 1;
  const stylesLegend = stylesSegs.filter((s) => s.value > 0).map((s) => `<div class="def-row"><span><span class="dot" style="background:${s.color}"></span>${s.label}</span><span class="def-value">${formatNumber(s.value)} \xB7 ${Math.round(s.value / stylesTotal * 100)}%</span></div>`).join("");
  const stylesHtml = `<div class="sharing-flex">${segDonut(stylesSegs, stylesTotal, formatNumber(data.totalNotes), "notes", `Note style breakdown for ${escapeHtml(data.year)}`)}<div class="sharing-legend">${stylesLegend || `<p class="muted">No notes classified.</p>`}</div></div>`;
  const weekdaySums = clockGrid.map((row) => row.reduce((a, b) => a + b, 0));
  const maxWeekday = Math.max(1, ...weekdaySums);
  const weekdayBars = weekdaySums.map((v, i) => `<div class="bar-wrap bar-static" title="${CLOCK_DAYS[i]}: ${formatNumber(v)} writing events"><span class="bar-stage"><span class="bar" style="height:${v ? Math.max(Math.round(v / maxWeekday * 100), 3) : 0}%; background:${PALETTE[i % PALETTE.length]}">${v ? `<span class="bar-value">${formatNumber(v)}</span>` : ""}</span></span><span class="bar-axis"><span class="bar-label">${CLOCK_DAYS[i]}</span></span></div>`).join("");
  const quietestActive = data.monthlyStats.map((s, i) => ({ month: MONTH_NAMES[i], words: s.wordCount })).filter((s) => s.words > 0).sort((a, b) => a.words - b.words)[0] || null;
  const dry = data.longestDrySpell;
  const rhythmExtrasHtml = `<div class="bars bars-compact">${weekdayBars}</div>
    <div class="def-row" style="margin-top:12px"><span class="def-label">Longest dry spell</span><span class="def-value">${dry ? `${formatNumber(dry.days)} days <span class="muted">\xB7 ${escapeHtml(fmtDate(dry.before))} \u2192 ${escapeHtml(fmtDate(dry.after))}</span>` : "\u2014"}</span></div>
    <div class="def-row"><span class="def-label">Quietest month</span><span class="def-value">${quietestActive ? `${escapeHtml(quietestActive.month)} \xB7 ${formatNumber(quietestActive.words)} words` : "\u2014"}</span></div>`;
  const maxBucket = Math.max(1, ...data.noteSizeBuckets.map((b) => b.count));
  const sizesHtml = `<ul class="mini-bar-list">${data.noteSizeBuckets.map((b) => `<li><span class="tag-name">${escapeHtml(b.label)}</span><span class="tag-bar-track"><span class="tag-bar" style="width:${Math.round(b.count / maxBucket * 100)}%"></span></span><span class="bar-count">${formatNumber(b.count)}</span></li>`).join("")}</ul>`;
  const titleChips = data.titleTopWords.map((w) => `<span class="chip">${escapeHtml(w.word)} <span class="muted">\xD7${formatNumber(w.count)}</span></span>`).join("");
  const taskChips = data.taskTopWords.map((w) => `<span class="chip">${escapeHtml(w.word)} <span class="muted">\xD7${formatNumber(w.count)}</span></span>`).join("");
  const titlesTasksHtml = `
    <div class="def-row"><span class="def-label">Untitled notes</span><span class="def-value">${formatNumber(data.untitledNotes)} <span class="muted">(${data.totalNotes ? Math.round(data.untitledNotes / data.totalNotes * 100) : 0}%)</span></span></div>
    <p class="muted" style="margin:12px 0 6px">Most common title words</p>
    <div class="chips" style="margin-top:0">${titleChips || '<span class="muted">\u2014</span>'}</div>
    <p class="muted" style="margin:12px 0 6px">Most common task words</p>
    <div class="chips" style="margin-top:0">${taskChips || '<span class="muted">\u2014</span>'}</div>`;
  const jsonForScript = (value) => JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
  const safeDataJson = jsonForScript(data);
  const safeStoryJson = jsonForScript(buildStoryLine(data));
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Your ${escapeHtml(data.year)} in Words</title>
<style>
  :root {
    ${styleProperties || ""}
    color-scheme: ${isDark ? "dark" : "light"};
    --ytd-bg: ${isDark ? "#15120f" : "#faf6ee"};
    --ytd-ink: ${isDark ? "#f3ead9" : "#211c15"};
    --ytd-muted: ${isDark ? "#b8ab94" : "#675b4c"};
    --ytd-card: ${isDark ? "#201c16" : "#fffdf8"};
    --ytd-surface-hover: ${isDark ? "rgba(243,234,217,.06)" : "rgba(128,110,80,.08)"};
    --ytd-border: ${isDark ? "rgba(214,192,150,.18)" : "rgba(128,110,80,.20)"};
    --ytd-border-strong: ${isDark ? "rgba(214,192,150,.34)" : "rgba(128,110,80,.36)"};
    --ytd-track: ${isDark ? "rgba(214,192,150,.12)" : "rgba(128,110,80,.13)"};
    --ytd-accent: ${isDark ? "#e07b39" : "#c2571b"};
    --ytd-accent-soft: ${isDark ? "rgba(224,123,57,.16)" : "rgba(194,87,27,.11)"};
    --ytd-link: ${isDark ? "#7cc4e8" : "#156896"};
    --ytd-teal: ${isDark ? "#5fd3b3" : "#2e7d6b"};
    --ytd-blue: ${isDark ? "#6fc3ff" : "#1976a8"};
    --ytd-up: ${isDark ? "#5fd3b3" : "#237a65"};
    --ytd-down: ${isDark ? "#ff8a7e" : "#b84035"};
    --ytd-shadow: ${isDark ? "0 1px 2px rgba(0,0,0,.35)" : "0 1px 3px rgba(60,42,18,.06)"};
    --ytd-font-body: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    --ytd-font-display: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;
  }
  * { box-sizing: border-box; }
  [hidden] { display: none !important; }
  html, body { height: 100%; background: var(--ytd-bg); }
  body {
    margin: 0; overflow: hidden;
    background: var(--ytd-bg);
    color: var(--ytd-ink);
    font-family: var(--ytd-font-body);
    font-weight: 400;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }
  #scroller {
    height: 100%; overflow-y: auto; overflow-x: hidden;
    padding: 20px clamp(12px, 2.5vw, 30px) 40px;
    scroll-behavior: smooth;
  }
  /* Wide screens: cap content width so widgets don't stretch indefinitely. */
  #scroller > * { max-width: 1520px; margin-left: auto; margin-right: auto; }
  .scroll-x { overflow-x: auto; padding-bottom: 4px; }
  h1 { font-size: clamp(26px, 3vw, 32px); letter-spacing: -.015em; margin: 0; font-weight: 600; font-family: var(--ytd-font-display); color: var(--ytd-ink); line-height: 1.15; }
  h2 { font-size: 19px; margin: 30px 0 10px; border-bottom: 1px solid var(--ytd-border); padding-bottom: 6px; color: var(--ytd-ink); font-family: var(--ytd-font-display); }
  .muted { color: var(--ytd-muted); font-size: .88em; }
  .story { font-family: var(--ytd-font-display); font-size: 15px; font-style: italic; max-width: 700px; margin: 6px 0 0; color: var(--ytd-muted); line-height: 1.5; }
  .dash-head { display: flex; flex-wrap: wrap; gap: 12px 24px; align-items: flex-start; justify-content: space-between; padding-bottom: 14px; border-bottom: 1px solid var(--ytd-border); }
  .toolbar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 0; padding-top: 2px; }
  button {
    font: inherit; font-size: 13.5px; font-weight: 500; cursor: pointer; border-radius: 9px;
    border: 1px solid var(--ytd-border-strong); background: var(--ytd-card); color: var(--ytd-ink);
    padding: 7px 13px; display: inline-flex; align-items: center; justify-content: center;
    transition: background-color .16s ease, border-color .16s ease, color .16s ease, transform .12s ease, box-shadow .16s ease;
  }
  button:hover:not(:disabled) { background: var(--ytd-surface-hover); border-color: var(--ytd-accent); }
  button:active:not(:disabled) { transform: translateY(1px); }
  button:focus-visible, select:focus-visible, input:focus-visible, .cloud-word:focus-visible { outline: 2px solid var(--ytd-link); outline-offset: 2px; }
  button:disabled { opacity: .55; cursor: wait; }
  .primary { background: var(--ytd-accent); border-color: var(--ytd-accent); color: #fff; box-shadow: var(--ytd-shadow); }
  .primary:hover:not(:disabled) { background: ${isDark ? "#ec8a49" : "#aa4913"}; border-color: ${isDark ? "#ec8a49" : "#aa4913"}; }
  .btn-ghost { background: transparent; border-color: transparent; color: var(--ytd-muted); padding: 4px 8px; font-size: 12.5px; }
  .btn-ghost:hover:not(:disabled) { background: rgba(255,244,214,.12); border-color: transparent; color: #f3ead9; }
  .btn-close {
    width: 28px; height: 28px; padding: 0; border-radius: 999px;
    border: 1px solid rgba(255,244,214,.22); background: rgba(255,244,214,.06); color: #f3ead9;
    font-size: 18px; line-height: 1; flex: none;
  }
  .btn-close:hover:not(:disabled) { background: rgba(255,244,214,.16); border-color: rgba(255,244,214,.4); }
  .btn-close-light { border-color: var(--ytd-border-strong); background: var(--ytd-card); color: var(--ytd-ink); }
  .btn-close-light:hover:not(:disabled) { background: var(--ytd-surface-hover); border-color: var(--ytd-accent); }
  .link-btn {
    border: none; padding: 0; background: none; color: var(--ytd-link);
    text-decoration: underline; text-decoration-color: ${isDark ? "rgba(124,196,232,.4)" : "rgba(21,104,150,.35)"};
    text-underline-offset: 2px; text-align: left; display: inline; font-weight: 500;
  }
  .link-btn:hover:not(:disabled) { background: none; border: none; text-decoration-color: currentColor; }
  .stats-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 12px; margin-top: 16px; }
  .stat-card {
    background: var(--ytd-card); border: 1px solid var(--ytd-border); border-radius: 12px;
    padding: 14px 15px; min-width: 0; box-shadow: var(--ytd-shadow);
    display: flex; flex-direction: column; justify-content: space-between;
    transition: border-color .18s ease, transform .18s ease;
  }
  .stat-card:hover { border-color: var(--ytd-border-strong); transform: translateY(-1px); }
  .stat-num { font-size: 25px; font-weight: 600; line-height: 1.15; color: var(--ytd-ink); font-family: var(--ytd-font-display); font-variant-numeric: tabular-nums; }
  .stat-sub { font-family: var(--ytd-font-body); font-size: 12.5px; font-weight: 500; color: var(--ytd-muted); white-space: nowrap; }
  .stat-label { font-size: 11px; color: var(--ytd-muted); margin-top: 5px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; }
  .stat-icon { color: var(--ytd-accent); margin-bottom: 6px; }
  .stat-icon .icon { width: 17px; height: 17px; margin-right: 0; }
  .icon { width: 15px; height: 15px; vertical-align: -2px; margin-right: 6px; flex: none; }
  .equiv-strip { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  .equiv-item {
    display: inline-flex; align-items: center; background: var(--ytd-card);
    border: 1px solid var(--ytd-border); border-radius: 999px;
    padding: 6px 13px; font-size: 12.5px; box-shadow: var(--ytd-shadow);
  }
  .equiv-item .icon { color: var(--ytd-accent); width: 14px; height: 14px; }
  .heatmap-scroll { overflow-x: auto; padding-bottom: 6px; }
  .heatmap { display: grid; grid-template-rows: 14px repeat(7, auto); gap: 3px; width: 100%; align-items: center; }
  .hm-cell { width: 100%; aspect-ratio: 1 / 1; min-width: 10px; min-height: 10px; max-height: 18px; border-radius: 3px; background: var(--ytd-track); transition: outline-color .1s ease, transform .1s ease; }
  .hm-cell:not(.hm-legend):hover { outline: 1.5px solid var(--ytd-ink); outline-offset: 0; transform: scale(1.15); z-index: 2; }
  .hm-month { font-size: 10px; line-height: 1; color: var(--ytd-muted); white-space: nowrap; font-weight: 500; }
  .hm-weekday { font-size: 9.5px; line-height: 1; color: var(--ytd-muted); text-align: right; padding-right: 4px; }
  .hm-legend { display: inline-block; width: 11px; height: 11px; min-width: 11px; min-height: 11px; aspect-ratio: auto; }
  .heatmap-legend { display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; justify-content: space-between; margin-top: 10px; font-size: 12px; color: var(--ytd-muted); }
  .legend-scale { display: inline-flex; align-items: center; gap: 5px; }
  .legend-highlights { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; }
  .legend-highlights strong { color: var(--ytd-ink); font-weight: 600; font-variant-numeric: tabular-nums; }
  .heatmap-legend .icon { color: var(--ytd-accent); width: 14px; height: 14px; margin-right: 4px; }
  .clock-grid { display: grid; grid-template-rows: 14px repeat(7, auto); gap: 3px; width: 100%; align-items: center; }
  .clock-cell { width: 100%; aspect-ratio: 1 / 1; min-width: 14px; min-height: 14px; max-height: 24px; border-radius: 3px; background: var(--ytd-track); transition: outline-color .1s ease, transform .1s ease; }
  .clock-cell:not(.hm-legend):hover { outline: 1.5px solid var(--ytd-ink); transform: scale(1.12); z-index: 2; }
  .clock-day { font-size: 10px; line-height: 1; color: var(--ytd-muted); text-align: right; padding-right: 5px; font-weight: 500; }
  .quad-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 14px; }
  .quad-cell {
    border: 1px solid var(--ytd-border); border-left: 3px solid var(--ytd-border-strong);
    border-radius: 10px; padding: 10px 13px; background: var(--ytd-surface-hover);
  }
  .quad-do { border-left-color: var(--ytd-accent); }
  .quad-schedule { border-left-color: var(--ytd-teal); }
  .quad-delegate { border-left-color: var(--ytd-blue); }
  .quad-avoid { border-left-color: var(--ytd-muted); }
  .quad-num { font-family: var(--ytd-font-display); font-size: 22px; font-weight: 600; line-height: 1.15; font-variant-numeric: tabular-nums; }
  .quad-label { font-size: 11px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; color: var(--ytd-muted); margin-top: 3px; }
  .mini-bar-list { list-style: none; padding: 0; margin: 0; }
  .mini-bar-list li { display: flex; align-items: center; gap: 10px; margin: 8px 0; font-size: 13.5px; }
  .bar-count { min-width: 44px; text-align: right; color: var(--ytd-muted); font-size: 12.5px; font-variant-numeric: tabular-nums; }
  .note-list { list-style: none; padding: 0; margin: 0; }
  .note-item { display: flex; flex-direction: column; gap: 2px; padding: 8px 0; border-bottom: 1px solid var(--ytd-border); }
  .note-item:first-child { padding-top: 0; }
  .note-item:last-child { border-bottom: none; padding-bottom: 0; }
  .note-meta { font-size: 12px; color: var(--ytd-muted); font-variant-numeric: tabular-nums; }
  .sharing-flex { display: flex; flex-wrap: wrap; gap: 20px; align-items: center; }
  .sharing-legend { flex: 1; min-width: 210px; }
  .donut { width: 118px; height: 118px; flex: none; max-width: 100%; }
  .donut-track { stroke: var(--ytd-track); }
  @media (max-width: 560px) {
    .quad-grid { grid-template-columns: 1fr; }
    .donut { width: 96px; height: 96px; }
    .sharing-legend { min-width: 0; flex-basis: 180px; }
    .bar-value { font-size: 9.5px; }
    .toolbar { width: 100%; }
    .toolbar button { flex: 1 1 auto; }
  }
  .donut-num { font-family: var(--ytd-font-display); font-size: 17px; font-weight: 600; fill: var(--ytd-ink); font-variant-numeric: tabular-nums; }
  .donut-label { font-size: 8px; fill: var(--ytd-muted); letter-spacing: .04em; text-transform: uppercase; }
  .dot { width: 9px; height: 9px; border-radius: 50%; display: inline-block; margin-right: 8px; vertical-align: middle; }
  .dashboard { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 14px; margin-top: 14px; align-items: stretch; }
  .widget {
    background: var(--ytd-card); border: 1px solid var(--ytd-border); border-radius: 14px;
    padding: 18px 20px; min-width: 0; color: var(--ytd-ink); box-shadow: var(--ytd-shadow);
    display: flex; flex-direction: column;
  }
  .widget-title { font-size: 11.5px; font-weight: 700; letter-spacing: .09em; text-transform: uppercase; color: var(--ytd-muted); margin: 0 0 14px; display: flex; align-items: center; }
  .widget-title .icon { color: var(--ytd-accent); width: 15px; height: 15px; }
  .widget, .stat-card { position: relative; }
  .widget:hover, .widget:focus-within, .stat-card:hover, .stat-card:focus-within { z-index: 40; }
  .widget-title { padding-right: 24px; }
  .info-btn {
    position: absolute; top: 10px; right: 10px; width: 18px; height: 18px; border-radius: 50%;
    border: 1px solid var(--ytd-border); background: transparent; color: var(--ytd-muted);
    font-family: var(--ytd-font-display); font-style: italic; font-weight: 700; font-size: 11px;
    line-height: 1; padding: 0; display: inline-flex; align-items: center; justify-content: center;
  }
  .info-btn:hover { color: var(--ytd-ink); border-color: var(--ytd-accent); filter: none; }
  .info-btn::after {
    content: attr(data-tip); position: absolute; top: calc(100% + 8px); right: 0;
    width: max-content; max-width: min(270px, 72vw);
    background: var(--ytd-ink); color: var(--ytd-bg);
    font-family: var(--ytd-font-body); font-style: normal; font-weight: 400; font-size: 12px;
    line-height: 1.45; text-align: left; padding: 9px 11px; border-radius: 8px;
    box-shadow: 0 8px 24px rgba(0,0,0,.25);
    opacity: 0; visibility: hidden; transform: translateY(-3px);
    transition: opacity .18s ease, transform .18s ease, visibility .18s; z-index: 30; pointer-events: none;
  }
  .info-btn:hover::after, .info-btn:focus::after { opacity: 1; visibility: visible; transform: translateY(0); }
  #cloudHero .info-btn { border-color: rgba(255,244,214,.35); color: #d8c3a5; }
  .widget-sub { margin-left: auto; font-size: 11px; font-weight: 500; letter-spacing: .02em; text-transform: none; color: var(--ytd-muted); }
  .widget ul { margin: 0; }
  .widget li { font-size: 13.5px; }
  .w-cloud { grid-column: span 8; } .w-top { grid-column: span 4; }
  .w-rhythm { grid-column: span 7; } .w-themes { grid-column: span 5; }
  .w-third { grid-column: span 4; } .w-5 { grid-column: span 5; } .w-7 { grid-column: span 7; } .w-8 { grid-column: span 8; } .w-full { grid-column: 1 / -1; }
  .bookends-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px 18px; }
  .bookends-grid .def-row {
    border: 1px solid var(--ytd-border); border-radius: 10px;
    padding: 10px 13px; background: var(--ytd-surface-hover);
    flex-direction: column; align-items: flex-start; gap: 3px;
  }
  .bookends-grid .def-value { text-align: left; }
  @media (max-width: 1100px) { .stats-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  @media (max-width: 980px) { .w-cloud, .w-top, .w-rhythm, .w-themes, .w-third, .w-5, .w-7, .w-8 { grid-column: span 12; } }
  @media (max-width: 600px) { .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .topword-list { display: flex; flex-direction: column; gap: 3px; flex: 1; justify-content: space-between; }
  .topword-row {
    display: grid; grid-template-columns: 24px minmax(0,1fr) 88px 46px; align-items: center; gap: 10px;
    width: 100%; text-align: left; border: 1px solid transparent; background: none;
    padding: 7px 8px; border-radius: 8px; font-size: 13.5px;
  }
  .topword-row:hover:not(:disabled) { background: var(--ytd-surface-hover); border-color: var(--ytd-border); }
  .topword-row.is-active { background: var(--ytd-accent-soft); border-color: var(--ytd-accent); }
  .tw-rank { color: var(--ytd-muted); font-weight: 700; font-size: 12px; font-variant-numeric: tabular-nums; }
  .tw-word { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .tw-track { height: 7px; border-radius: 4px; background: var(--ytd-track); overflow: hidden; }
  .tw-bar { display: block; height: 100%; border-radius: 4px; background: var(--ytd-accent); }
  .tw-count { text-align: right; color: var(--ytd-muted); font-size: 12.5px; font-variant-numeric: tabular-nums; }
  .def-row { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 4px 12px; padding: 7px 0; border-bottom: 1px solid var(--ytd-border); font-size: 13.5px; }
  .def-row:last-child { border-bottom: none; }
  .def-label { font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--ytd-muted); white-space: nowrap; }
  .def-value { text-align: right; font-weight: 600; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
  .task-ratio-track { height: 10px; border-radius: 999px; background: var(--ytd-track); overflow: hidden; margin: 8px 0 12px; }
  .task-ratio-bar { height: 100%; border-radius: 999px; background: var(--ytd-teal); }
  .cloud-controls { display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; margin: 6px 0 4px; font-size: 13.5px; color: var(--ytd-ink); }
  .cloud-controls label { display: inline-flex; align-items: center; gap: 8px; }
  .cloud-controls select {
    font: inherit; font-size: 13px; background: var(--ytd-card); color: var(--ytd-ink);
    border: 1px solid var(--ytd-border-strong); border-radius: 7px; padding: 5px 10px; cursor: pointer;
  }
  .cloud-controls input[type="range"] { font: inherit; accent-color: var(--ytd-accent); cursor: pointer; }
  #cloud {
    position: relative; width: 100%; overflow: hidden; margin-top: 10px;
    font-family: var(--ytd-font-display); flex: 0 0 auto; min-height: 360px;
  }
  .cloud-word {
    position: absolute; border: none; background: none; padding: 0; display: block;
    line-height: 1; white-space: nowrap; transform-origin: center; border-radius: 4px;
    animation: cloudPop .55s cubic-bezier(.2, 1.3, .35, 1) backwards;
    transition: transform .16s ease, filter .16s ease, opacity .16s ease;
  }
  @keyframes cloudPop {
    from { opacity: 0; transform: translate(-50%,-50%) rotate(var(--deg, 0deg)) scale(.55); }
    to { opacity: var(--word-opacity, 1); transform: translate(-50%,-50%) rotate(var(--deg, 0deg)) scale(1); }
  }
  .spinner {
    display: inline-block; width: 14px; height: 14px; margin-right: 8px; vertical-align: -2px;
    border-radius: 50%; border: 2px solid var(--ytd-border-strong); border-top-color: var(--ytd-accent);
    animation: spin .7s linear infinite; flex: none;
  }
  .spinner[hidden] { display: none; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .cloud-word:hover:not(:disabled) {
    background: none; border: none; z-index: 5; filter: brightness(1.22);
    transform: translate(-50%,-50%) rotate(var(--deg, 0deg)) scale(1.09) !important;
  }
  .cloud-word.selected {
    z-index: 6; text-decoration: none;
    outline: 1.5px dashed rgba(255,217,160,.85); outline-offset: 4px;
  }
  #cloudHero {
    margin-top: 0; border-radius: 14px; padding: 18px 20px 20px;
    color: #f3ead9; border: 1px solid rgba(255,180,100,.2);
    background:
      radial-gradient(1100px 520px at 18% 6%, rgba(255,138,61,.22), transparent 60%),
      radial-gradient(900px 480px at 86% 92%, rgba(95,211,179,.16), transparent 60%),
      radial-gradient(720px 420px at 80% 10%, rgba(255,95,122,.14), transparent 55%),
      #161310;
    color-scheme: dark;
  }
  .cloud-hero-eyebrow {
    text-align: center;
    font-size: 11.5px; font-weight: 700; letter-spacing: .22em; color: #d8c3a5; margin-bottom: 6px;
  }
  #cloudHero .muted { color: #cbb99c; }
  #cloudHero .cloud-controls { color: #f3ead9; justify-content: center; }
  #cloudHero .cloud-controls select { background: #26201a; color: #f3ead9; border-color: rgba(255,244,214,.28); }
  #cloudHero .cloud-controls select option { background: #26201a; color: #f3ead9; }
  #cloudHero .cloud-controls select:hover { border-color: rgba(255,180,100,.6); }
  #cloudHero #wordDetail { background: rgba(255,244,214,.07); border-color: rgba(255,244,214,.2); border-left-color: #ff8a3d; color: #f3ead9; }
  #cloudHero .link-btn { color: #ffd9a0; text-decoration-color: rgba(255,217,160,.45); }
  #wordDetail {
    background: var(--ytd-card); color: var(--ytd-ink);
    border: 1px solid var(--ytd-border); border-left: 4px solid var(--ytd-accent); border-radius: 10px;
    padding: 14px 16px; margin-top: 14px; position: relative;
  }
  #wordDetail[hidden] { display: none; }
  .wd-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 4px; }
  #wordDetail h3 { margin: 0; font-size: 22px; font-family: var(--ytd-font-display); line-height: 1.2; }
  #wordDetail p { margin: 4px 0; font-size: 13.5px; }
  #wordDetail ul { margin: 6px 0 0; padding-left: 18px; font-size: 13.5px; }
  #wordDetail li { margin: 4px 0; }
  /* Bar charts: dedicated stage keeps every bar on the exact same baseline & proportional height. */
  .bars { display: flex; gap: 6px; align-items: stretch; height: 184px; padding-top: 4px; min-width: 0; }
  .bars-mid { height: 148px; }
  .bars-compact { height: 118px; }
  .bar-wrap {
    flex: 1 1 0; display: flex; flex-direction: column; align-items: stretch;
    border: none; background: none; padding: 0; min-width: 0; border-radius: 6px;
  }
  .bar-wrap:not(.bar-static):hover:not(:disabled) { background: var(--ytd-surface-hover); border: none; }
  .bar-wrap.is-active { background: var(--ytd-accent-soft); }
  .bar-wrap.is-active .bar-label { color: var(--ytd-accent); font-weight: 700; }
  .bar-wrap.bar-static { cursor: default; }
  .bar-stage {
    flex: 1 1 0; min-height: 0; width: 100%;
    display: flex; flex-direction: column; justify-content: flex-end; align-items: center;
    border-bottom: 1.5px solid var(--ytd-border-strong); padding: 20px 2px 0;
  }
  .bar-value {
    position: absolute; bottom: 100%; left: 50%; transform: translateX(-50%);
    font-size: 10.5px; line-height: 1.2; text-align: center; color: var(--ytd-muted);
    margin-bottom: 4px; white-space: nowrap; font-variant-numeric: tabular-nums; pointer-events: none;
  }
  .bar {
    position: relative; display: block; width: 100%; max-width: 48px; border-radius: 5px 5px 0 0;
    min-height: 0; flex: 0 0 auto; transition: opacity .15s ease, filter .15s ease;
  }
  .bar-wrap:not(.bar-static):hover .bar { filter: brightness(1.08); }
  .bar-axis {
    display: flex; flex-direction: column; align-items: center; padding-top: 6px; flex: none;
    min-height: 22px; width: 100%;
  }
  .bar-label {
    text-align: center; font-size: 11.5px; line-height: 1.2; color: var(--ytd-muted);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%; font-weight: 500;
  }
  .bar-delta { font-size: 9.5px; line-height: 1.2; text-align: center; min-height: 12px; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .delta-up { color: var(--ytd-up); }
  .delta-down { color: var(--ytd-down); }
  .chips { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 4px; align-content: flex-start; }
  .chip {
    border-radius: 999px; font-size: 12.5px; padding: 5px 11px; overflow-wrap: anywhere;
    border: 1px solid var(--ytd-border-strong); background: var(--ytd-surface-hover); color: var(--ytd-ink);
    display: inline-flex; align-items: center; gap: 5px;
  }
  .chip-month { font-weight: 700; color: var(--ytd-muted); font-size: 11px; text-transform: uppercase; letter-spacing: .04em; }
  .chip-sep { color: var(--ytd-muted); }
  button.chip.is-active { background: var(--ytd-accent-soft); border-color: var(--ytd-accent); color: var(--ytd-ink); }
  button.chip.is-active .chip-month { color: var(--ytd-accent); }
  #tagList { list-style: none; padding: 0; margin: 0; }
  #tagList li { display: flex; align-items: center; gap: 10px; margin: 8px 0; }
  .tag-name { flex: 0 1 112px; min-width: 0; overflow-wrap: anywhere; }
  .tag-bar-track { flex: 1; min-width: 32px; height: 8px; border-radius: 999px; background: var(--ytd-track); overflow: hidden; }
  .tag-bar { display: block; height: 100%; border-radius: 999px; background: var(--ytd-teal); }
  .status {
    display: inline-flex; align-items: center; margin: 12px 0 0; padding: 8px 14px;
    border-radius: 9px; background: var(--ytd-card); border: 1px solid var(--ytd-border-strong);
    font-size: 13px; color: var(--ytd-ink); box-shadow: var(--ytd-shadow);
  }
  .status[hidden] { display: none; }
  .poster-preview-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 28px; border-bottom: 1px solid var(--ytd-border); padding-bottom: 6px; }
  .poster-preview-head h2 { margin: 0; border: none; padding: 0; }
  .empty-state {
    border: 1px dashed var(--ytd-border-strong); background: var(--ytd-card); color: var(--ytd-ink);
    border-radius: 14px; padding: 28px 22px; margin-top: 20px; text-align: center;
  }
  @media (prefers-reduced-motion: reduce) {
    .cloud-word { animation: none; transition: none; }
    .spinner { animation-duration: 1.6s; }
    #scroller { scroll-behavior: auto; }
    button, .stat-card, .hm-cell, .clock-cell, .bar { transition: none; }
    .info-btn::after { transition: none; }
  }
  footer { margin-top: 36px; padding-top: 14px; border-top: 1px solid var(--ytd-border); font-size: 12.5px; color: var(--ytd-muted); }
</style>
</head>
<body>
  <div id="scroller">
  <div class="dash-head">
    <div>
      <h1>Your ${escapeHtml(data.year)} in Words</h1>
      <p class="story">${escapeHtml(buildStoryLine(data))}</p>
    </div>
    <div class="toolbar">
      <button type="button" id="saveReport" class="primary"${isEmpty ? " hidden" : ""}>${icon("save")}Save report note</button>
      <button type="button" id="downloadImage" ${isEmpty ? "hidden" : ""}>${icon("download")}Download poster</button>
      <button type="button" id="toggleSettings">${icon("sliders")}Settings</button>
      <button type="button" id="openReport" hidden>Open report note</button>
    </div>
  </div>
  <p class="status" id="status" role="status" aria-live="polite" hidden><span id="statusSpinner" class="spinner" hidden></span><span id="statusText"></span></p>

  ${isEmpty ? `<div class="empty-state"><h2 style="border:none;margin-top:0">No notes found for ${escapeHtml(data.year)}${data.tagsArray.length ? ` with tags: ${escapeHtml(data.tagsArray.join(", "))}` : ""}</h2><p>Use the Settings button above to change the year or tags \u2014 everything is calculated on this device.</p></div>` : `
  <section class="stats-grid">
    <div class="stat-card">${infoBtn("Notes whose creation date falls in the selected year.")}<div class="stat-icon">${icon("note")}</div><div class="stat-num">${formatNumber(data.totalStats.notesCreated)}</div><div class="stat-label">notes created</div></div>
    <div class="stat-card">${infoBtn("Total words across all notes created in the year, counted after stripping markdown and formatting scaffolding.")}<div class="stat-icon">${icon("type")}</div><div class="stat-num">${formatNumber(data.totalStats.totalWords)}</div><div class="stat-label">words written</div></div>
    <div class="stat-card">${infoBtn("Distinct kept words after filler and formatting exclusions \u2014 your active vocabulary size.")}<div class="stat-icon">${icon("book")}</div><div class="stat-num">${formatNumber(data.uniqueWords)}</div><div class="stat-label">unique words</div></div>
    <div class="stat-card">${infoBtn("Distinct days on which you created or edited a note this year.")}<div class="stat-icon">${icon("calendarCheck")}</div><div class="stat-num">${formatNumber(data.writingDays)}</div><div class="stat-label">writing days</div></div>
    <div class="stat-card">${infoBtn("Completed tasks (and how many are still open) across this year's notes.")}<div class="stat-icon">${icon("checkCircle")}</div><div class="stat-num">${formatNumber(data.totalStats.tasksDone)}<span class="stat-sub"> / ${formatNumber(data.totalStats.tasksOpen)} open</span></div><div class="stat-label">tasks done</div></div>
    <div class="stat-card">${infoBtn("Total words written this year divided by notes created.")}<div class="stat-icon">${icon("sigma")}</div><div class="stat-num">${formatNumber(data.avgWordsPerNote)}</div><div class="stat-label">avg words / note</div></div>
  </section>
  ${equivStrip}

  <div class="dashboard">
  <section id="cloudHero" class="widget w-cloud">
    ${infoBtn("Your most frequent words, sized by how often you used them. Click a word for details (counts, months, notes). Use the month filter or cloud-size slider; filler and Amplenote formatting words are already excluded.")}
    <div class="cloud-hero-eyebrow">THE WORDS OF YOUR YEAR</div>
    <div class="cloud-controls">
      <label>Cloud size: <input id="cloudSize" type="range" min="20" max="${MAX_CLOUD_RENDER_WORDS}" step="10" value="${DEFAULT_CLOUD_WORDS}"> <span id="cloudSizeLabel">${DEFAULT_CLOUD_WORDS}</span> words</label>
      <label>Month:
        <select id="monthFilter">${monthOptions}</select>
      </label>
      <button type="button" id="clearMonthFilter" class="btn-ghost" hidden>Reset</button>
    </div>
    <div id="cloud"></div>
    <div id="wordDetail" hidden></div>
  </section>

  <section class="widget w-top">
    ${infoBtn("Highest-count kept words for the year. Click a row to open its detail panel in the word cloud.")}
    <div class="widget-title">${icon("trending")}Top words<span class="widget-sub">click to inspect</span></div>
    <div class="topword-list">${topWordsList}</div>
  </section>

  <section class="widget w-rhythm">
    ${infoBtn("Words written per month (by note creation month). The small \u25B2\u25BC percentage is the change vs last month. Click a bar to filter the word cloud to that month.")}
    <div class="widget-title">${icon("activity")}Monthly rhythm \xB7 words per month<span class="widget-sub">click a bar to filter</span></div>
    <div class="bars">${monthlyBars}</div>
  </section>

  <section class="widget w-themes">
    ${infoBtn("Each month's single most-used word. Click a chip to filter the word cloud to that month.")}
    <div class="widget-title">${icon("tag")}Month themes<span class="widget-sub">top word per month</span></div>
    <div class="chips">${monthThemes}</div>
  </section>

  <section class="widget w-full">
    ${infoBtn("GitHub-style calendar: each cell is one day, darker means more words written that day (attributed by note creation date). Months run across the top, weekdays down the left. Hover a cell for its exact count.")}
    <div class="widget-title">${icon("calendar")}Writing heatmap \xB7 words per day</div>
    ${heatmapHtml}
  </section>

  <section class="widget w-third">
    ${infoBtn("The five longest notes created this year, by word count. Click a title to open the note.")}
    <div class="widget-title">${icon("note")}Longest notes</div>
    <ul class="note-list">${longestList}</ul>
  </section>

  <section class="widget w-third">
    ${infoBtn("Completion progress across this year's notes, plus the most task-heavy notes. Click a title to open the note.")}
    <div class="widget-title">${icon("checkCircle")}Tasks</div>
    <div class="def-row"><span class="def-label">Done</span><span class="def-value">${formatNumber(data.totalStats.tasksDone)} of ${formatNumber(data.totalStats.totalTasks)} (${taskDonePct}%)</span></div>
    <div class="task-ratio-track"><span class="task-ratio-bar" style="display:block;width:${taskDonePct}%"></span></div>
    <ul class="note-list">${taskedList}</ul>
  </section>

  <section class="widget w-third">
    ${infoBtn("How this year's notes spread across tags (system tags hidden). Bar length equals note count.")}
    <div class="widget-title">${icon("tag")}Notes by tag</div>
    ${data.tagBreakdown.length ? `<ul id="tagList">${tagList}</ul>` : `<p class="muted">No tags on this year's notes.</p>`}
  </section>

  <section class="widget w-7">
    ${infoBtn("When you create or edit notes: rows are weekdays (Monday first), columns are hours of day, darker means more writing events. Times use your local timezone.")}
    <div class="widget-title">${icon("clock")}Writing clock \xB7 when you write</div>
    ${clockHtml}
  </section>

  <section class="widget w-5">
    ${infoBtn("Donut: published, shared, archived, and private notes. Below it: notes revisited on a later day, and median/longest lifespan (creation to last edit, in days).")}
    <div class="widget-title">${icon("share")}Sharing &amp; lifespans</div>
    ${sharingHtml}
  </section>

  <section class="widget w-8">
    ${infoBtn("Victory points (Amplenote's task values) summed by completion month; your Eisenhower split by urgent \xD7 important flags; median days from task creation to completion; and repeating-task count.")}
    <div class="widget-title">${icon("target")}Task patterns \xB7 victory by month</div>
    ${taskPatternsHtml}
  </section>

  <section class="widget w-third">
    ${infoBtn("Counts of structured elements across this year's notes: images, links, table rows, code blocks, headings, list items, quotes, and footnotes.")}
    <div class="widget-title">${icon("grid")}Anatomy of your notes</div>
    ${anatomyHtml}
  </section>

  <section class="widget w-8">
    ${infoBtn("Cumulative distinct kept words by month-end \u2014 how your active vocabulary grew through the year. The line only goes up; the final value is your unique-words total.")}
    <div class="widget-title">${icon("trending")}Vocabulary growth \xB7 cumulative unique words</div>
    ${vocabHtml}
  </section>

  <section class="widget w-third">
    ${infoBtn("Hapax legomena are words used exactly once. Lexical diversity is unique words \xF7 total kept words. Longest words require 3+ uses; phrases are adjacent word pairs (bigrams).")}
    <div class="widget-title">${icon("type")}Word lab</div>
    ${wordLabHtml}
  </section>

  <section class="widget w-8">
    ${infoBtn("Notes per creation year across your whole vault in the current scope \u2014 not just this year. The highlighted bar is the year you are viewing.")}
    <div class="widget-title">${icon("database")}Vault timeline \xB7 notes per year</div>
    ${vaultHtml}
  </section>

  <section class="widget w-third">
    ${infoBtn("Each note classified by its dominant line type \u2014 prose, lists, tables, or code. The donut is the mix across this year's notes.")}
    <div class="widget-title">${icon("shapes")}Note styles</div>
    ${stylesHtml}
  </section>

  <section class="widget w-third">
    ${infoBtn("Writing events per weekday, your longest gap between writing days (with the day you came back), and your quietest month by words.")}
    <div class="widget-title">${icon("calendar")}Rhythm extras</div>
    ${rhythmExtrasHtml}
  </section>

  <section class="widget w-third">
    ${infoBtn("Distribution of this year's notes by length: short (under 100 words), medium (100\u2013499), long (500\u20131,999), and epic (2,000+).")}
    <div class="widget-title">${icon("layers")}Note sizes</div>
    ${sizesHtml}
  </section>

  <section class="widget w-third">
    ${infoBtn("Share of notes with no title, the most-used words in note titles, and the most-used words inside task text.")}
    <div class="widget-title">${icon("note")}Titles &amp; tasks</div>
    ${titlesTasksHtml}
  </section>

  <section class="widget w-full">
    ${infoBtn("Defining word, busiest month, and the first and last notes you created this year. Click a title to open that note.")}
    <div class="widget-title">${icon("bookmark")}Bookends</div>
    <div class="bookends-grid">${bookendRows}</div>
  </section>
  </div>`}

  <div id="posterPreview" hidden>
    <div class="poster-preview-head">
      <h2>Poster preview</h2>
      <button type="button" id="closePosterPreview" class="btn-close btn-close-light" aria-label="Close poster preview">&times;</button>
    </div>
    <p class="muted" style="margin:8px 0 12px">If the download didn't start, right-click (or long-press) this image to save it.</p>
    <img id="posterImg" alt="Year wrapped poster preview" style="max-width:100%;border:1px solid var(--ytd-border-strong);border-radius:10px;display:block">
  </div>

  <footer>
    Computed locally on this device from your notes \u2014 no fetches, fonts, or trackers; nothing left your PC.
    Scope: year ${escapeHtml(data.year)}${data.tagsArray.length ? ` \xB7 tags: ${escapeHtml(data.tagsArray.join(", "))}` : " \xB7 all tags"} \xB7 ${formatNumber(data.totalNotes)} notes analyzed.
  </footer>

  </div>
<script>
var DATA = ${safeDataJson};
var STORY_LINE = ${safeStoryJson};
var ACTIONS = ${JSON.stringify(EMBED_ACTIONS)};
var MONTHS = DATA.monthNames;
var PALETTE = ${JSON.stringify(PALETTE)};
var DARK_PALETTE = ${JSON.stringify(PALETTE_DARK)};
var POSTER_PALETTE = DARK_PALETTE;
var lastReportUuid = null;

function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function setStatus(msg) {
  var box = document.getElementById("status");
  var t = document.getElementById("statusText");
  var text = msg || "";
  if (t) t.textContent = text;
  if (box) box.hidden = !text;
}
function setBusy(busy, msg) {
  var s = document.getElementById("statusSpinner");
  if (s) s.hidden = !busy;
  if (msg != null) setStatus(msg);
  else if (busy) {
    var box = document.getElementById("status");
    if (box) box.hidden = false;
  }
}
function callHost(action, payload) {
  if (!window.callAmplenotePlugin) {
    return Promise.reject(new Error("Open this viewer inside Amplenote to use host actions."));
  }
  return window.callAmplenotePlugin(action, payload);
}

function visibleWords() {
  var limit = parseInt(document.getElementById("cloudSize").value, 10) || ${DEFAULT_CLOUD_WORDS};
  var month = parseInt(document.getElementById("monthFilter").value, 10);
  var list = DATA.cloudWords.map(function (w) {
    return { entry: w, count: month >= 0 ? (w.months[month] || 0) : w.count };
  }).filter(function (x) { return x.count > 0; });
  list.sort(function (a, b) { return b.count - a.count; });
  return list.slice(0, limit);
}

var measureCtx = null;
function measureWordPx(word, size, weight) {
  try {
    if (!measureCtx) measureCtx = document.createElement("canvas").getContext("2d");
    measureCtx.font = weight + " " + size + "px Georgia, 'Times New Roman', serif";
    return measureCtx.measureText(word).width;
  } catch (e) {
    return word.length * size * 0.58;
  }
}

function renderCloud() {
  var cloud = document.getElementById("cloud");
  if (!cloud) return;
  cloud.textContent = "";
  var vis = visibleWords();
  if (!vis.length) {
    cloud.style.height = "auto";
    cloud.appendChild(el("p", "muted", "No words to show for this filter."));
    return;
  }
  var Wpx = cloud.clientWidth || 800;
  var Hpx = Math.round(Math.max(420, Math.min(620, Wpx * 0.58)));
  var maxSize = Math.max(64, Math.min(148, Wpx * 0.115));
  var minSize = Math.max(12, maxSize * 0.12);
  cloud.style.height = Hpx + "px";
  var cx = Wpx / 2, cy = Hpx / 2, rx = Wpx / 2 - 14, ry = Hpx / 2 - 16;
  var max = vis[0].count, min = vis[vis.length - 1].count;
  var logMin = Math.log(Math.max(min, 1)), logMax = Math.log(Math.max(max, 1));
  var monthSel = parseInt(document.getElementById("monthFilter").value, 10);
  var placed = [];
  vis.forEach(function (x, i) {
    var ratio = logMax > logMin ? (Math.log(Math.max(x.count, 1)) - logMin) / (logMax - logMin) : 0.5;
    var size = Math.round(minSize + (maxSize - minSize) * Math.pow(ratio, 1.35));
    var weight = ratio > 0.8 ? "700" : ratio > 0.5 ? "600" : "500";
    var deg = (i > 3 && i % 8 === 4) ? 90 : (i > 3 && i % 11 === 7 ? -90 : 0);
    var wdt = measureWordPx(x.entry.word, size, weight);
    var hgt = size * 1.08;
    var bw = wdt, bh = hgt;
    if (deg === 90 || deg === -90) { bw = hgt; bh = wdt; }
    else if (deg !== 0) {
      var rad = Math.abs(deg) * Math.PI / 180;
      bw = wdt * Math.cos(rad) + hgt * Math.sin(rad);
      bh = wdt * Math.sin(rad) + hgt * Math.cos(rad);
    }
    bw += 2; bh += 2;
    var ok = false, px = cx, py = cy;
    // Bound total placement work: tighter spiral budget once the cloud is dense.
    var maxAttempts = placed.length > 250 ? 3500 : 9000;
    for (var t = 0; t < maxAttempts; t++) {
      var ang = t * 0.22;
      var rr2 = t * 0.55;
      var tx = cx + rr2 * Math.cos(ang);
      var ty = cy + rr2 * Math.sin(ang) * 0.78;
      if (Math.abs(tx - cx) > rx || Math.abs(ty - cy) > ry) {
        if (rr2 > Math.max(rx, ry) * 1.3) break;
        continue;
      }
      var rect = { x1: tx - bw / 2, y1: ty - bh / 2, x2: tx + bw / 2, y2: ty + bh / 2 };
      var corners = [[rect.x1, rect.y1], [rect.x2, rect.y1], [rect.x1, rect.y2], [rect.x2, rect.y2]];
      var cornersOk = true;
      for (var c = 0; c < 4; c++) {
        var dxn = (corners[c][0] - cx) / rx;
        var dyn = (corners[c][1] - cy) / ry;
        if (dxn * dxn + dyn * dyn > 1.02) { cornersOk = false; break; }
      }
      if (!cornersOk) continue;
      var hit = false;
      for (var p = 0; p < placed.length; p++) {
        var q = placed[p];
        if (!(rect.x2 < q.x1 || rect.x1 > q.x2 || rect.y2 < q.y1 || rect.y1 > q.y2)) { hit = true; break; }
      }
      if (hit) continue;
      px = tx; py = ty; placed.push(rect); ok = true; break;
    }
    if (!ok) return;
    var btn = el("button", "cloud-word", x.entry.word);
    btn.type = "button";
    btn.style.left = px + "px";
    btn.style.top = py + "px";
    btn.style.transform = "translate(-50%,-50%) rotate(" + deg + "deg)";
    btn.style.setProperty("--deg", deg + "deg");
    btn.style.animationDelay = Math.min(i * 18, 700) + "ms";
    btn.style.fontSize = size + "px";
    btn.style.fontWeight = weight;
    if (i === 0) {
      btn.style.background = "linear-gradient(92deg,#ffd9a0 0%,#ff8a3d 45%,#ff5f7a 100%)";
      btn.style.webkitBackgroundClip = "text";
      btn.style.backgroundClip = "text";
      btn.style.color = "transparent";
    } else if (i < 6) {
      btn.style.color = DARK_PALETTE[i % DARK_PALETTE.length];
    } else {
      btn.style.color = "#f3ead9";
      btn.style.opacity = String(0.38 + ratio * 0.62);
      btn.style.setProperty("--word-opacity", String(0.38 + ratio * 0.62));
    }
    btn.title = x.entry.word + " \u2014 " + x.count + (monthSel >= 0 ? " this month" : " times") + " \xB7 in " + x.entry.notesCount + " notes";
    btn.addEventListener("click", function () { showWordDetail(x.entry, btn); });
    cloud.appendChild(btn);
  });
}

var __cloudResizeTimer = null;
window.addEventListener("resize", function () {
  if (!document.getElementById("cloud")) return;
  clearTimeout(__cloudResizeTimer);
  __cloudResizeTimer = setTimeout(renderCloud, 180);
});

function showWordDetail(word, btn, scrollIntoViewIfHidden) {
  var panel = document.getElementById("wordDetail");
  if (!panel) return;
  Array.prototype.forEach.call(panel.ownerDocument.querySelectorAll(".cloud-word.selected"), function (b) { b.classList.remove("selected"); });
  Array.prototype.forEach.call(panel.ownerDocument.querySelectorAll(".js-top-word.is-active"), function (r) { r.classList.remove("is-active"); });
  if (btn) btn.classList.add("selected");
  Array.prototype.forEach.call(panel.ownerDocument.querySelectorAll(".js-top-word"), function (r) {
    if (r.getAttribute("data-word") === word.word) r.classList.add("is-active");
  });
  panel.hidden = false;
  panel.textContent = "";

  var month = parseInt(document.getElementById("monthFilter").value, 10);
  var headlineCount = month >= 0 ? (word.months[month] || 0) : word.count;
  var head = el("div", "wd-head");
  var title = el("h3", "", word.word);
  title.style.color = btn && btn.style.color && btn.style.color !== "transparent" ? btn.style.color : "#ffd9a0";
  head.appendChild(title);
  var closeBtn = el("button", "btn-close", "\xD7");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Close word details");
  closeBtn.addEventListener("click", function () { closeWordDetail(); });
  head.appendChild(closeBtn);
  panel.appendChild(head);

  var meta = el("p", "", "Used " + headlineCount + " times" + (month >= 0 ? " in " + MONTHS[month] : " in " + DATA.year) + " \xB7 appears in " + word.notesCount + " notes.");
  panel.appendChild(meta);

  var monthBits = [];
  word.months.forEach(function (c, i) { if (c > 0) monthBits.push(MONTHS[i] + " \xD7" + c); });
  if (monthBits.length) panel.appendChild(el("p", "muted", monthBits.join(" \xB7 ")));

  // When a month filter is active, only show notes created in that month so the
  // detail panel agrees with the month-scoped counts.
  var detailNotes = word.notes || [];
  if (month >= 0) {
    detailNotes = detailNotes.filter(function (n) { return new Date(n.created).getMonth() === month; });
  }
  if (detailNotes.length) {
    panel.appendChild(el("p", "", month >= 0 ? "In these notes this month (click to open):" : "In these notes (click to open):"));
    var ul = el("ul");
    detailNotes.forEach(function (n) {
      var li = el("li");
      var b = el("button", "link-btn js-open-note", n.name);
      b.type = "button";
      b.setAttribute("data-uuid", n.uuid);
      li.appendChild(b);
      li.appendChild(el("span", "muted", " \u2014 \xD7" + n.count + " \xB7 " + String(n.created).slice(0, 10)));
      ul.appendChild(li);
    });
    panel.appendChild(ul);
  } else if (month >= 0 && word.notes && word.notes.length) {
    panel.appendChild(el("p", "muted", "No tracked notes for this word were created in " + MONTHS[month] + "."));
  }
  wireOpenNoteButtons(panel);
  if (scrollIntoViewIfHidden) {
    var rect = panel.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > window.innerHeight) {
      panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }
}

function closeWordDetail() {
  var panel = document.getElementById("wordDetail");
  if (panel) panel.hidden = true;
  Array.prototype.forEach.call(document.querySelectorAll(".cloud-word.selected"), function (b) { b.classList.remove("selected"); });
  Array.prototype.forEach.call(document.querySelectorAll(".js-top-word.is-active"), function (r) { r.classList.remove("is-active"); });
}

function syncMonthActiveState(monthVal) {
  var m = String(monthVal);
  Array.prototype.forEach.call(document.querySelectorAll(".js-month-bar"), function (b) {
    var active = b.getAttribute("data-month") === m && m !== "-1";
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-pressed", active ? "true" : "false");
  });
  var clearBtn = document.getElementById("clearMonthFilter");
  if (clearBtn) clearBtn.hidden = (m === "-1");
}

function wireOpenNoteButtons(root) {
  Array.prototype.forEach.call((root || document).querySelectorAll(".js-open-note"), function (b) {
    if (b.__ytdWired) return;
    b.__ytdWired = true;
    b.addEventListener("click", function () {
      setBusy(true, "Opening note\u2026");
      callHost(ACTIONS.OPEN_NOTE, { noteUUID: b.getAttribute("data-uuid") })
        .then(function () { setBusy(false, ""); })
        .catch(function (err) { setBusy(false, String(err && err.message ? err.message : err)); });
    });
  });
}

function setMonthFilter(month, scrollToCloud) {
  var sel = document.getElementById("monthFilter");
  var nextVal = String(month);
  if (sel && sel.value === nextVal && nextVal !== "-1" && scrollToCloud) {
    nextVal = "-1";
  }
  if (sel) sel.value = nextVal;
  closeWordDetail();
  syncMonthActiveState(nextVal);
  renderCloud();
  if (scrollToCloud) {
    var hero = document.getElementById("cloudHero");
    if (hero) {
      var rect = hero.getBoundingClientRect();
      if (rect.top < 0 || rect.top > window.innerHeight * 0.65) {
        hero.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }
}

document.addEventListener("keydown", function (ev) {
  if (ev.key === "Escape") closeWordDetail();
});

var clearMonthBtn = document.getElementById("clearMonthFilter");
if (clearMonthBtn) {
  clearMonthBtn.addEventListener("click", function () { setMonthFilter("-1", false); });
}

var closePosterBtn = document.getElementById("closePosterPreview");
if (closePosterBtn) {
  closePosterBtn.addEventListener("click", function () {
    var preview = document.getElementById("posterPreview");
    if (preview) preview.hidden = true;
  });
}

document.getElementById("toggleSettings").addEventListener("click", function () {
  var btn = this;
  btn.disabled = true;
  setBusy(true, "Opening settings\u2026");
  callHost(ACTIONS.OPEN_SETTINGS_PROMPT, {}).then(function (res) {
    btn.disabled = false;
    if (res && res.ok === false) throw new Error(res.error || "Could not update settings.");
    if (res && res.cancelled) { setBusy(false, "Settings unchanged."); return; }
    setBusy(true, "Settings saved \u2014 recomputing locally\u2026");
    setTimeout(function () { window.location.reload(); }, 900);
  }).catch(function (err) {
    btn.disabled = false;
    setBusy(false, String(err && err.message ? err.message : err));
  });
});

var cloudSize = document.getElementById("cloudSize");
if (cloudSize) {
  cloudSize.addEventListener("input", function () {
    document.getElementById("cloudSizeLabel").textContent = cloudSize.value;
    renderCloud();
  });
  document.getElementById("monthFilter").addEventListener("change", function () { setMonthFilter(this.value); });
  renderCloud();
}

Array.prototype.forEach.call(document.querySelectorAll(".js-month-bar"), function (b) {
  b.addEventListener("click", function () { setMonthFilter(b.getAttribute("data-month"), true); });
});
wireOpenNoteButtons(document);

Array.prototype.forEach.call(document.querySelectorAll(".js-top-word"), function (row) {
  row.addEventListener("click", function () {
    var word = row.getAttribute("data-word");
    var entry = null;
    DATA.cloudWords.forEach(function (w) { if (w.word === word) entry = w; });
    if (entry) showWordDetail(entry, null, true);
  });
});

document.getElementById("saveReport").addEventListener("click", function () {
  var btn = this;
  btn.disabled = true;
  setBusy(true, "Rendering poster image + building report locally\u2026");
  setTimeout(function () {
    var imageDataUrl = null;
    try { imageDataUrl = drawPoster().toDataURL("image/png"); } catch (e) { imageDataUrl = null; }
    callHost(ACTIONS.SAVE_REPORT, imageDataUrl ? { imageDataUrl: imageDataUrl } : {}).then(function (res) {
      btn.disabled = false;
      if (!res || res.ok === false || !res.noteUUID) throw new Error((res && res.error) || "Could not save the report note.");
      lastReportUuid = res.noteUUID;
      document.getElementById("openReport").hidden = false;
      setBusy(false, "Saved: " + res.noteName + (res.imageEmbedded ? " \u2014 poster image embedded at the top." : " \u2014 poster image could not be embedded, text-only note saved."));
    }).catch(function (err) {
      btn.disabled = false;
      setBusy(false, String(err && err.message ? err.message : err));
    });
  }, 30);
});

document.getElementById("openReport").addEventListener("click", function () {
  if (!lastReportUuid) return;
  callHost(ACTIONS.OPEN_NOTE, { noteUUID: lastReportUuid }).catch(function (err) {
    setStatus(String(err && err.message ? err.message : err));
  });
});

/* ---- Poster image: rendered entirely on-device via canvas ---- */
function fmtNum(n) { return Number(n || 0).toLocaleString("en-US"); }
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
}
function wrapLines(ctx, text, maxWidth, maxLines) {
  var words = String(text).split(" ");
  var lines = [], line = "";
  for (var i = 0; i < words.length; i++) {
    var test = line ? line + " " + words[i] : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      if (lines.length >= maxLines) return lines;
      line = words[i];
    } else { line = test; }
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
}

function drawPoster() {
  if (DATA.totalNotes === 0) throw new Error("No data to render for this year yet.");
  var W = 1600, H = 2100, M = 90;
  var cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  var ctx = cv.getContext("2d");
  var ink = "#f6ead2", muted = "#b8a888", accent = "#ff8a3d";
  ctx.fillStyle = "#161310"; ctx.fillRect(0, 0, W, H);
  var aurora1 = ctx.createRadialGradient(W * 0.18, H * 0.08, 40, W * 0.18, H * 0.08, 760);
  aurora1.addColorStop(0, "rgba(255,138,61,.20)"); aurora1.addColorStop(1, "rgba(255,138,61,0)");
  ctx.fillStyle = aurora1; ctx.fillRect(0, 0, W, H);
  var aurora2 = ctx.createRadialGradient(W * 0.86, H * 0.92, 40, W * 0.86, H * 0.92, 720);
  aurora2.addColorStop(0, "rgba(95,211,179,.15)"); aurora2.addColorStop(1, "rgba(95,211,179,0)");
  ctx.fillStyle = aurora2; ctx.fillRect(0, 0, W, H);
  var bandGrad = ctx.createLinearGradient(0, 0, W, 0);
  bandGrad.addColorStop(0, "#ffd9a0"); bandGrad.addColorStop(0.5, "#ff8a3d"); bandGrad.addColorStop(1, "#ff5f7a");
  ctx.fillStyle = bandGrad; ctx.fillRect(0, 0, W, 14);

  var y = 118;
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.fillStyle = muted; ctx.font = "600 27px Georgia, serif";
  try { ctx.letterSpacing = "3px"; } catch (e) {}
  ctx.fillText("AMPLENOTE \xB7 YEAR IN REVIEW", M, y);
  try { ctx.letterSpacing = "0px"; } catch (e) {}
  y += 30;

  ctx.font = "600 172px Georgia, serif";
  var yearText = String(DATA.year);
  var yearW = ctx.measureText(yearText).width;
  var yearGrad = ctx.createLinearGradient(M, 0, M + yearW + 80, 0);
  yearGrad.addColorStop(0, "#ffd9a0"); yearGrad.addColorStop(0.5, "#ff8a3d"); yearGrad.addColorStop(1, "#ff5f7a");
  ctx.fillStyle = yearGrad;
  ctx.fillText(yearText, M, y + 150);
  ctx.fillStyle = accent; ctx.font = "italic 400 58px Georgia, serif";
  ctx.fillText("in words", M + yearW + 36, y + 150);
  ctx.fillStyle = muted; ctx.font = "400 30px Georgia, serif";
  var scope = (DATA.tagsArray && DATA.tagsArray.length ? DATA.tagsArray.join(", ") : "All tags") + " \xB7 " + fmtNum(DATA.totalNotes) + " notes";
  ctx.fillText(scope, M, y + 208);
  y += 208 + 42;

  ctx.strokeStyle = accent; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(M, y); ctx.lineTo(W - M, y); ctx.stroke();
  y += 62;

  ctx.fillStyle = ink; ctx.font = "italic 400 35px Georgia, serif";
  var story = STORY_LINE;
  var storyLines = wrapLines(ctx, story, W - 2 * M, 3);
  storyLines.forEach(function (line) { ctx.fillText(line, M, y); y += 48; });
  y += 26;

  var stats = [
    ["NOTES CREATED", fmtNum(DATA.totalStats.notesCreated)],
    ["WORDS WRITTEN", fmtNum(DATA.totalStats.totalWords)],
    ["UNIQUE WORDS", fmtNum(DATA.uniqueWords)],
    ["WRITING DAYS", fmtNum(DATA.writingDays)],
    ["TASKS DONE / OPEN", fmtNum(DATA.totalStats.tasksDone) + " / " + fmtNum(DATA.totalStats.tasksOpen)],
    ["AVG WORDS / NOTE", fmtNum(DATA.avgWordsPerNote)]
  ];
  var cols = 3, boxW = (W - 2 * M - (cols - 1) * 24) / 3, boxH = 150;
  stats.forEach(function (s, i) {
    var bx = M + (i % 3) * (boxW + 24), by = y + Math.floor(i / 3) * (boxH + 24);
    rr(ctx, bx, by, boxW, boxH, 18);
    ctx.strokeStyle = "rgba(255,220,170,.35)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = ink; ctx.font = "600 52px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText(s[1], bx + boxW / 2, by + 70);
    ctx.fillStyle = muted; ctx.font = "600 23px Georgia, serif";
    ctx.fillText(s[0], bx + boxW / 2, by + 116);
    ctx.textAlign = "left";
  });
  y += 2 * (boxH + 24) + 44;

  ctx.fillStyle = muted; ctx.font = "600 28px Georgia, serif";
  try { ctx.letterSpacing = "2px"; } catch (e) {}
  ctx.fillText("THE WORDS OF " + DATA.year, M, y);
  try { ctx.letterSpacing = "0px"; } catch (e) {}
  y += 34;

  var cloudWords = DATA.cloudWords.slice(0, 56);
  if (cloudWords.length) {
    var maxC = cloudWords[0].count, minC = cloudWords[cloudWords.length - 1].count;
    var logMin = Math.log(Math.max(minC, 1)), logMax = Math.log(Math.max(maxC, 1));
    var rows = [], row = [], rowW = 0, rowMax = 0;
    cloudWords.forEach(function (w) {
      var ratio = logMax > logMin ? (Math.log(Math.max(w.count, 1)) - logMin) / (logMax - logMin) : 0.5;
      var size = Math.round(30 + ratio * 62);
      ctx.font = (ratio > 0.6 ? "700 " : "500 ") + size + "px Georgia, 'Times New Roman', serif";
      var ww = ctx.measureText(w.word).width;
      if (rowW + ww + 26 > W - 2 * M && row.length) { rows.push({ items: row, max: rowMax }); row = []; rowW = 0; rowMax = 0; }
      row.push({ word: w.word, size: size, width: ww, ratio: ratio });
      rowW += ww + 26;
      if (size > rowMax) rowMax = size;
    });
    if (row.length) rows.push({ items: row, max: rowMax });
    var cloudTop = y, budget = 560, wordIndex = 0;
    for (var r = 0; r < rows.length; r++) {
      if (y - cloudTop > budget) break;
      var baseline = y + rows[r].max;
      var x = M;
      rows[r].items.forEach(function (it) {
        ctx.font = (it.size > 64 ? "700 " : "500 ") + it.size + "px Georgia, 'Times New Roman', serif";
        if (wordIndex < 6) { ctx.fillStyle = POSTER_PALETTE[wordIndex % POSTER_PALETTE.length]; ctx.globalAlpha = 1; }
        else { ctx.fillStyle = "#f3ead9"; ctx.globalAlpha = 0.42 + it.ratio * 0.58; }
        ctx.fillText(it.word, x, baseline);
        x += it.width + 26;
        wordIndex++;
      });
      y = baseline + 36;
    }
    ctx.globalAlpha = 1;
    y += 18;
  }

  ctx.fillStyle = muted; ctx.font = "600 28px Georgia, serif";
  try { ctx.letterSpacing = "2px"; } catch (e) {}
  ctx.fillText("MONTHLY RHYTHM \xB7 WORDS PER MONTH", M, y);
  try { ctx.letterSpacing = "0px"; } catch (e) {}
  y += 26;
  var chartH = 170, baseY = y + chartH, chartW = W - 2 * M, colW = chartW / 12;
  var maxMW = 1;
  DATA.monthlyStats.forEach(function (s) { if (s.wordCount > maxMW) maxMW = s.wordCount; });
  ctx.strokeStyle = "rgba(255,220,170,.35)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(M, baseY); ctx.lineTo(W - M, baseY); ctx.stroke();
  DATA.monthlyStats.forEach(function (s, i) {
    var bw = colW * 0.62;
    var bh = (s.wordCount / maxMW) * chartH;
    var bx = M + i * colW + (colW - bw) / 2;
    if (bh > 0) {
      ctx.fillStyle = (DATA.busiestMonth && i === DATA.busiestMonth.index) ? accent : "#8a6f4d";
      rr(ctx, bx, baseY - bh, bw, bh, 6); ctx.fill();
    }
    ctx.textAlign = "center";
    ctx.fillStyle = muted; ctx.font = "600 24px Georgia, serif";
    ctx.fillText(DATA.monthNames[i].slice(0, 3), M + i * colW + colW / 2, baseY + 36);
    if (s.wordCount) {
      ctx.fillStyle = ink; ctx.font = "600 23px Georgia, serif";
      ctx.fillText(fmtNum(s.wordCount), M + i * colW + colW / 2, baseY - bh - 12);
    }
    ctx.textAlign = "left";
  });
  y = baseY + 84;

  var themes = [];
  DATA.monthlyTopWord.forEach(function (w, i) { if (w) themes.push(DATA.monthNames[i].slice(0, 3) + " \u2014 " + w); });
  if (themes.length) {
    ctx.fillStyle = muted; ctx.font = "600 28px Georgia, serif";
    try { ctx.letterSpacing = "2px"; } catch (e) {}
    ctx.fillText("MONTH THEMES", M, y);
    try { ctx.letterSpacing = "0px"; } catch (e) {}
    y += 44;
    ctx.fillStyle = ink; ctx.font = "400 29px Georgia, serif";
    var half = Math.ceil(themes.length / 2);
    themes.forEach(function (t, i) {
      var col = i < half ? 0 : 1;
      var rIdx = i < half ? i : i - half;
      ctx.fillText(t, M + col * (chartW / 2), y + rIdx * 40);
    });
    y += half * 40 + 20;
  }

  ctx.strokeStyle = "rgba(255,220,170,.35)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(M, y); ctx.lineTo(W - M, y); ctx.stroke();
  y += 52;
  ctx.font = "400 26px Georgia, serif"; ctx.fillStyle = muted;
  var genDate = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  ctx.fillText("Generated locally in Amplenote \xB7 " + genDate + " \xB7 nothing left this device", M, y);
  if (DATA.dominantWord) {
    ctx.textAlign = "right";
    ctx.fillText("Top word: " + DATA.dominantWord.word + " \xD7" + fmtNum(DATA.dominantWord.count), W - M, y);
    ctx.textAlign = "left";
  }
  return cv;
}

var dlBtn = document.getElementById("downloadImage");
if (dlBtn) {
  dlBtn.addEventListener("click", function () {
    if (DATA.totalNotes === 0) { setStatus("Nothing to render for this year yet."); return; }
    setBusy(true, "Rendering poster locally\u2026");
    setTimeout(function () {
      try {
        var cv = drawPoster();
        document.getElementById("posterImg").src = cv.toDataURL("image/png");
        var previewEl = document.getElementById("posterPreview");
        previewEl.hidden = false;
        previewEl.scrollIntoView({ behavior: "smooth", block: "start" });
        var fileName = "ytd-wrapped-" + DATA.year + ".png";
        if (cv.toBlob) {
          cv.toBlob(function (blob) {
            if (!blob) { setBusy(false, "Could not render image."); return; }
            var url = URL.createObjectURL(blob);
            var a = document.createElement("a");
            a.href = url; a.download = fileName;
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
            setBusy(false, "Poster downloaded: " + fileName + " \u2014 rendered entirely on this device. Preview below; right-click to save a copy if needed.");
          }, "image/png");
        } else {
          var a2 = document.createElement("a");
          a2.href = cv.toDataURL("image/png"); a2.download = fileName;
          document.body.appendChild(a2); a2.click(); a2.remove();
          setBusy(false, "Poster downloaded: " + fileName + " \u2014 rendered entirely on this device. Preview below; right-click to save a copy if needed.");
        }
      } catch (err) {
        setBusy(false, "Could not render image: " + String(err && err.message ? err.message : err));
      }
    }, 30);
  });
}
</script>
</body>
</html>`;
}

// anp-20-ytd-wrapped/lib/api/notesApi.js
async function fetchNoteHandles(app, tagsArray) {
  if (tagsArray.length > 0) {
    const perTagResults = await Promise.all(
      tagsArray.map((tag) => app.filterNotes({ tag, group: VAULT_GROUP }))
    );
    const byUuid = /* @__PURE__ */ new Map();
    for (const handle of perTagResults.flat()) {
      if (handle && handle.uuid && !byUuid.has(handle.uuid)) byUuid.set(handle.uuid, handle);
    }
    return [...byUuid.values()];
  }
  return app.filterNotes({ group: VAULT_GROUP });
}
async function getNoteTasks(app, uuid) {
  return app.getNoteTasks({ uuid }, { includeDone: true });
}
async function getNoteContent(app, uuid) {
  const content = await app.getNoteContent({ uuid });
  return content ?? "";
}
async function createReportNote(app, name, tags) {
  return app.createNote(name, tags);
}
async function writeReportContent(app, uuid, content) {
  return app.replaceNoteContent({ uuid }, content);
}
async function deleteReportNote(app, uuid) {
  if (typeof app.deleteNote === "function") {
    await app.deleteNote({ uuid });
  } else if (typeof app.trashNote === "function") {
    await app.trashNote({ uuid });
  }
}
async function openNote(app, uuid) {
  return app.navigate(`https://www.amplenote.com/notes/${uuid}`);
}
async function attachImageToNote(app, uuid, dataUrl) {
  if (!dataUrl || typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) {
    return null;
  }
  const comma = dataUrl.indexOf(",");
  const base64 = comma >= 0 ? dataUrl.slice(comma + 1) : "";
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  const byteLength = Math.max(0, Math.floor(base64.length * 3 / 4) - padding);
  if (byteLength > MAX_IMAGE_BYTES) {
    console.warn("[YTDWrapped] Poster image exceeds 10MB limit; skipping embed.");
    return null;
  }
  let note = null;
  if (typeof app.findNote === "function") {
    note = await app.findNote({ uuid });
  }
  if (note && typeof note.attachMedia === "function") {
    return note.attachMedia(dataUrl);
  }
  if (typeof app.attachNoteMedia === "function") {
    return app.attachNoteMedia({ uuid }, dataUrl);
  }
  return null;
}

// anp-20-ytd-wrapped/lib/utils/dateUtils.js
function localYear(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? NaN : d.getFullYear();
}
function localDayKey(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function dayKeyToIndex(day) {
  const [y, m, d] = String(day).split("-").map(Number);
  if (!y || !m || !d) return NaN;
  return Date.UTC(y, m - 1, d) / 864e5;
}
function dayDiff(from, to) {
  const a = new Date(from);
  const b = new Date(to);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;
  const aIdx = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const bIdx = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return (bIdx - aIdx) / 864e5;
}
function filterByCreatedYear(noteHandles, year) {
  return noteHandles.filter((item) => localYear(item.created) === year);
}
function toUUIDs(noteHandles) {
  return noteHandles.map((item) => item.uuid);
}
function buildReportNoteName(now = /* @__PURE__ */ new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = `${String(now.getFullYear()).slice(2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const hms = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `${ymd}_${hms} YTD Wrapper`;
}

// anp-20-ytd-wrapped/lib/utils/wordUtils.js
function countWords(markdown) {
  const text = stripMarkdownSyntax(String(markdown ?? "")).replace(/^\s*\|?[\s:|-]+\|[\s:|-]*$/gm, " ").replace(/\|/g, " ").replace(/^\s{0,3}#{1,6}\s+/gm, " ").replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, " ").replace(/[*`~]/g, " ");
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}
function stripMarkdownSyntax(content) {
  return content.replace(/<!--[\s\S]*?-->/g, " ").replace(/<[^>]*>/g, " ").replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1 ").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1 ").replace(/\[\^[^\]]*\]/g, " ").replace(/https?:\/\/\S+|www\.\S+/gi, " ").replace(/=[a-zA-Z]+\([^)]*\)/g, " ");
}
function tokenizeForFrequency(content, fillerWords) {
  return stripMarkdownSyntax(content).toLowerCase().replace(/[^a-zA-Z0-9\s]/g, " ").split(/\s+/).filter(
    (word) => word && !fillerWords.has(word) && word.length > 1 && !/\d/.test(word)
  );
}
function addWordsToCounter(wordCounter, words) {
  words.forEach((word) => {
    wordCounter[word] = (wordCounter[word] || 0) + 1;
  });
  return wordCounter;
}
function getTopWords(wordCounter, limit) {
  return Object.entries(wordCounter).sort((a, b) => b[1] - a[1]).slice(0, limit);
}
function parseExcludeWords(str) {
  return new Set(
    String(str || "").toLowerCase().split(/[,\s]+/).filter(Boolean)
  );
}
function countUniqueWords(wordCounter) {
  return Object.keys(wordCounter).length;
}

// anp-20-ytd-wrapped/lib/utils/asyncUtils.js
async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const workerCount = Math.max(1, Math.min(limit, items.length));
  const workers = Array.from({ length: workerCount }, async () => {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      results[index] = await fn(items[index], index);
    }
  });
  await Promise.all(workers);
  return results;
}

// anp-20-ytd-wrapped/lib/features/noteRecords.js
var FETCH_CONCURRENCY = 6;
async function fetchNoteRecords(app, handles, excludeSet) {
  return mapWithConcurrency(handles, FETCH_CONCURRENCY, async (note) => {
    const [tasksResult, contentResult] = await Promise.allSettled([
      getNoteTasks(app, note.uuid),
      getNoteContent(app, note.uuid)
    ]);
    let tasks = [];
    let tasksFailed = false;
    if (tasksResult.status === "fulfilled") {
      tasks = tasksResult.value || [];
    } else {
      tasksFailed = true;
      console.error(`Error getting tasks for note ${note.uuid}:`, tasksResult.reason);
    }
    let markdown = "";
    let contentFailed = false;
    if (contentResult.status === "fulfilled") {
      markdown = contentResult.value ?? "";
    } else {
      contentFailed = true;
      console.error(`Error getting content for note ${note.uuid}:`, contentResult.reason);
    }
    return {
      note,
      tasks,
      tasksFailed,
      markdown,
      contentFailed,
      wordCount: contentFailed ? 0 : countWords(markdown),
      tokens: contentFailed ? [] : tokenizeForFrequency(markdown, excludeSet)
    };
  });
}

// anp-20-ytd-wrapped/lib/features/collectYearData.js
async function collectYearData(app, { year, tagsArray, excludeSet, topWords }) {
  const allHandles = await fetchNoteHandles(app, tagsArray);
  const noteHandles = filterByCreatedYear(allHandles, year);
  const vaultYearCounts = {};
  {
    const seenVault = /* @__PURE__ */ new Set();
    for (const handle of allHandles) {
      if (!handle || !handle.uuid || seenVault.has(handle.uuid)) continue;
      seenVault.add(handle.uuid);
      const handleYear = localYear(handle.created);
      if (Number.isFinite(handleYear)) vaultYearCounts[handleYear] = (vaultYearCounts[handleYear] || 0) + 1;
    }
  }
  const vaultYears = Object.entries(vaultYearCounts).map(([y, count]) => ({ year: parseInt(y, 10), count })).sort((a, b) => a.year - b.year);
  const monthlyStats = Array(12).fill().map(() => ({
    notesCreated: 0,
    notesUpdated: 0,
    taskCount: 0,
    wordCount: 0
  }));
  const monthlyCounters = Array(12).fill().map(() => /* @__PURE__ */ Object.create(null));
  const globalCounter = /* @__PURE__ */ Object.create(null);
  const wordDetail = /* @__PURE__ */ new Map();
  const writingDaySet = /* @__PURE__ */ new Set();
  const dailyWordCounts = /* @__PURE__ */ Object.create(null);
  const tagCounter = /* @__PURE__ */ Object.create(null);
  const noteDetails = [];
  const writeClock = Array(7).fill().map(() => Array(24).fill(0));
  const taskQuadrant = { doFirst: 0, schedule: 0, delegate: 0, avoid: 0 };
  const victoryByMonth = Array(12).fill(0);
  let victoryTotal = 0;
  let repeatingTasks = 0;
  const completionDays = [];
  const sharing = { published: 0, shared: 0, archived: 0, private: 0 };
  let revisitedNotes = 0;
  const lifespanDaysList = [];
  const contentAnatomy = { images: 0, links: 0, tableRows: 0, codeBlocks: 0, headings: 0, listItems: 0, quotes: 0, footnotes: 0 };
  const bigramCounter = /* @__PURE__ */ Object.create(null);
  const taskWordCounter = /* @__PURE__ */ Object.create(null);
  const titleWordCounter = /* @__PURE__ */ Object.create(null);
  let untitledNotes = 0;
  const noteStyles = { Prose: 0, Lists: 0, Tables: 0, Code: 0 };
  const totalStats = {
    notesCreated: 0,
    notesUpdated: 0,
    totalTasks: 0,
    tasksDone: 0,
    tasksDismissed: 0,
    tasksOpen: 0,
    totalWords: 0
  };
  const addWritingDay = (timestamp) => {
    if (!timestamp) return;
    const day = localDayKey(timestamp);
    if (!day) return;
    if (parseInt(day.slice(0, 4), 10) === year) writingDaySet.add(day);
  };
  const addClockEvent = (date) => {
    if (!date || isNaN(date) || date.getFullYear() !== year) return;
    writeClock[(date.getDay() + 6) % 7][date.getHours()]++;
  };
  const taskTsMs = (ts) => ts == null || !Number.isFinite(ts) ? null : ts < 1e12 ? ts * 1e3 : ts;
  const medianOf = (values) => {
    if (!values.length) return null;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  };
  const records = await fetchNoteRecords(app, noteHandles, excludeSet);
  for (const record of records) {
    const { note, tasks, tasksFailed, markdown, contentFailed, wordCount, tokens } = record;
    const createdDate = new Date(note.created);
    const updatedDate = new Date(note.updated);
    const createdMonth = createdDate.getMonth();
    if (!Number.isFinite(createdMonth)) continue;
    const noteName = note.name || "Untitled Note";
    monthlyStats[createdMonth].notesCreated++;
    totalStats.notesCreated++;
    if (updatedDate.getFullYear() === year) {
      monthlyStats[updatedDate.getMonth()].notesUpdated++;
      totalStats.notesUpdated++;
    }
    addWritingDay(note.created);
    addWritingDay(note.updated);
    addClockEvent(createdDate);
    if (note.updated && note.updated !== note.created) addClockEvent(updatedDate);
    if (note.published) sharing.published++;
    else if (note.shared) sharing.shared++;
    else if (note.archived) sharing.archived++;
    else sharing.private++;
    const lifespanDays = dayDiff(note.created, note.updated);
    if (lifespanDays != null && lifespanDays > 0) lifespanDaysList.push(lifespanDays);
    const createdDayKey = localDayKey(note.created);
    const updatedDayKey = localDayKey(note.updated);
    if (createdDayKey && updatedDayKey && updatedDayKey !== createdDayKey) revisitedNotes++;
    for (const tag of note.tags || []) {
      tagCounter[tag] = (tagCounter[tag] || 0) + 1;
    }
    if (!note.name || !String(note.name).trim()) untitledNotes++;
    else addWordsToCounter(titleWordCounter, tokenizeForFrequency(String(note.name), excludeSet));
    let taskTotal = 0, tasksDone = 0, tasksDismissed = 0;
    if (!tasksFailed) {
      taskTotal = tasks.length;
      for (const task of tasks) {
        if (!task) continue;
        if (task.completedAt != null) tasksDone++;
        else if (task.dismissedAt != null) tasksDismissed++;
        if (task.important && task.urgent) taskQuadrant.doFirst++;
        else if (task.important) taskQuadrant.schedule++;
        else if (task.urgent) taskQuadrant.delegate++;
        else taskQuadrant.avoid++;
        if (task.isRepeating) repeatingTasks++;
        if (task.content) addWordsToCounter(taskWordCounter, tokenizeForFrequency(String(task.content), excludeSet));
        const victory = Number(task.victoryValue);
        if (task.completedAt != null && Number.isFinite(victory)) {
          victoryTotal += victory;
          const completedDate = new Date(taskTsMs(task.completedAt));
          if (completedDate.getFullYear() === year) victoryByMonth[completedDate.getMonth()] += victory;
        }
        const createdMs = taskTsMs(task.createdAt);
        const completedMs = taskTsMs(task.completedAt);
        if (createdMs != null && completedMs != null && completedMs >= createdMs) {
          const days = dayDiff(createdMs, completedMs);
          if (days != null) completionDays.push(days);
        }
      }
      monthlyStats[createdMonth].taskCount += taskTotal;
      totalStats.totalTasks += taskTotal;
      totalStats.tasksDone += tasksDone;
      totalStats.tasksDismissed += tasksDismissed;
    }
    if (!contentFailed) {
      monthlyStats[createdMonth].wordCount += wordCount;
      totalStats.totalWords += wordCount;
      const createdDay = localDayKey(note.created);
      if (createdDay && wordCount > 0) {
        dailyWordCounts[createdDay] = (dailyWordCounts[createdDay] || 0) + wordCount;
      }
      const countMatches = (re) => (markdown.match(re) || []).length;
      contentAnatomy.images += countMatches(/!\[[^\]]*\]\(/g);
      contentAnatomy.links += (markdown.replace(/!\[[^\]]*\]\([^)]*\)/g, " ").match(/\[[^\]]+\]\(/g) || []).length;
      contentAnatomy.tableRows += countMatches(/^\s*\|.*\|\s*$/gm);
      contentAnatomy.codeBlocks += Math.floor(countMatches(/^```/gm) / 2);
      contentAnatomy.headings += countMatches(/^#{1,6}\s/gm);
      contentAnatomy.listItems += countMatches(/^\s*(?:[-*+]|\d+\.)\s/gm);
      contentAnatomy.quotes += countMatches(/^\s*>\s?/gm);
      contentAnatomy.footnotes += countMatches(/\[\^[^\]]+\]/g);
      const perNoteCounter = /* @__PURE__ */ Object.create(null);
      addWordsToCounter(perNoteCounter, tokens);
      for (let t = 0; t + 1 < tokens.length; t++) {
        const pair = tokens[t] + " " + tokens[t + 1];
        bigramCounter[pair] = (bigramCounter[pair] || 0) + 1;
      }
      {
        let listLines = 0, tableLines = 0, codeLines = 0, proseLines = 0, inFence = false;
        for (const line of markdown.split("\n")) {
          const trimmed = line.trim();
          if (/^```/.test(trimmed)) {
            inFence = !inFence;
            codeLines++;
            continue;
          }
          if (inFence) {
            if (trimmed) codeLines++;
            continue;
          }
          if (!trimmed) continue;
          if (/^\s*\|/.test(line)) tableLines++;
          else if (/^\s*(?:[-*+]|\d+\.)\s/.test(line)) listLines++;
          else proseLines++;
        }
        const signals = [["Code", codeLines], ["Lists", listLines], ["Tables", tableLines]].sort((a, b) => b[1] - a[1]);
        noteStyles[signals[0][1] > proseLines ? signals[0][0] : "Prose"]++;
      }
      for (const [word, count] of Object.entries(perNoteCounter)) {
        globalCounter[word] = (globalCounter[word] || 0) + count;
        monthlyCounters[createdMonth][word] = (monthlyCounters[createdMonth][word] || 0) + count;
        let detail = wordDetail.get(word);
        if (!detail && wordDetail.size < CLOUD_DETAIL_WORD_LIMIT) {
          detail = { notesCount: 0, notes: /* @__PURE__ */ new Map() };
          wordDetail.set(word, detail);
        }
        if (detail) {
          detail.notesCount++;
          if (detail.notes.size < CLOUD_DETAIL_NOTE_LIMIT) {
            detail.notes.set(note.uuid, { uuid: note.uuid, name: noteName, created: note.created, count });
          }
        }
      }
    }
    noteDetails.push({
      uuid: note.uuid,
      name: noteName,
      created: note.created,
      updated: note.updated,
      tags: note.tags || [],
      wordCount,
      taskTotal,
      tasksDone,
      tasksOpen: taskTotal - tasksDone - tasksDismissed
    });
  }
  totalStats.tasksOpen = totalStats.totalTasks - totalStats.tasksDone - totalStats.tasksDismissed;
  const byCreatedAsc = [...noteHandles].sort((a, b) => new Date(a.created) - new Date(b.created));
  const firstNote = byCreatedAsc.length ? { uuid: byCreatedAsc[0].uuid, name: byCreatedAsc[0].name || "Untitled Note", created: byCreatedAsc[0].created } : null;
  const lastNote = byCreatedAsc.length ? { uuid: byCreatedAsc[byCreatedAsc.length - 1].uuid, name: byCreatedAsc[byCreatedAsc.length - 1].name || "Untitled Note", created: byCreatedAsc[byCreatedAsc.length - 1].created } : null;
  const cloudWords = getTopWords(globalCounter, MAX_CLOUD_WORDS).map(([word, count], rank) => {
    const detail = wordDetail.get(word);
    return {
      word,
      count,
      notesCount: detail ? detail.notesCount : 0,
      months: monthlyCounters.map((counter) => counter[word] || 0),
      // Per-note detail only ships for renderable ranks; the 10k pool stays lean.
      notes: detail && rank < MAX_CLOUD_RENDER_WORDS ? [...detail.notes.values()].sort((a, b) => b.count - a.count).slice(0, CLOUD_DETAIL_NOTE_LIMIT) : []
    };
  });
  let busiestMonthIndex = 0;
  monthlyStats.forEach((stats, i) => {
    if (stats.wordCount > monthlyStats[busiestMonthIndex].wordCount) busiestMonthIndex = i;
  });
  let busiestDay = null;
  for (const [day, words] of Object.entries(dailyWordCounts)) {
    if (!busiestDay || words > busiestDay.wordCount) busiestDay = { date: day, wordCount: words };
  }
  let longestStreakDays = 0;
  {
    const days = [...writingDaySet].sort();
    let run = 0;
    let prevIndex = null;
    for (const day of days) {
      const index = dayKeyToIndex(day);
      run = prevIndex != null && index - prevIndex === 1 ? run + 1 : 1;
      if (run > longestStreakDays) longestStreakDays = run;
      prevIndex = index;
    }
  }
  let busiestWriteSlot = null;
  writeClock.forEach((row, weekday) => row.forEach((events, hour) => {
    if (events > 0 && (!busiestWriteSlot || events > busiestWriteSlot.events)) {
      busiestWriteSlot = { weekday, hour, events };
    }
  }));
  const medianCompletion = medianOf(completionDays);
  const medianLifespan = medianOf(lifespanDaysList);
  const cumUniqueByMonth = [];
  {
    const seenWords = /* @__PURE__ */ new Set();
    monthlyCounters.forEach((counter) => {
      Object.keys(counter).forEach((word) => seenWords.add(word));
      cumUniqueByMonth.push(seenWords.size);
    });
  }
  let hapaxCount = 0;
  let totalTokens = 0;
  for (const count of Object.values(globalCounter)) {
    totalTokens += count;
    if (count === 1) hapaxCount++;
  }
  const longestWords = Object.entries(globalCounter).filter(([, count]) => count >= 3).sort((a, b) => b[0].length - a[0].length || b[1] - a[1]).slice(0, 5).map(([word, count]) => ({ word, count }));
  let longestDrySpell = null;
  {
    const days = [...writingDaySet].sort();
    for (let i = 1; i < days.length; i++) {
      const gap = dayKeyToIndex(days[i]) - dayKeyToIndex(days[i - 1]) - 1;
      if (gap > 0 && (!longestDrySpell || gap > longestDrySpell.days)) {
        longestDrySpell = { days: gap, before: days[i - 1], after: days[i] };
      }
    }
  }
  const noteSizeBuckets = [
    { label: "Short \xB7 <100", count: 0 },
    { label: "Medium \xB7 100\u2013499", count: 0 },
    { label: "Long \xB7 500\u20131,999", count: 0 },
    { label: "Epic \xB7 2,000+", count: 0 }
  ];
  for (const detail of noteDetails) {
    if (detail.wordCount < 100) noteSizeBuckets[0].count++;
    else if (detail.wordCount < 500) noteSizeBuckets[1].count++;
    else if (detail.wordCount < 2e3) noteSizeBuckets[2].count++;
    else noteSizeBuckets[3].count++;
  }
  return {
    year,
    tagsArray,
    topWords,
    totalNotes: noteHandles.length,
    totalStats,
    monthlyStats,
    monthNames: MONTH_NAMES,
    uniqueWords: countUniqueWords(globalCounter),
    writingDays: writingDaySet.size,
    dailyWordCounts,
    busiestDay,
    longestStreakDays,
    writeClock,
    busiestWriteSlot,
    taskQuadrant,
    victoryTotal,
    victoryByMonth,
    medianCompletionDays: medianCompletion == null ? null : Number(medianCompletion.toFixed(1)),
    repeatingTasks,
    sharing,
    revisitedNotes,
    medianLifespanDays: medianLifespan == null ? null : Number(medianLifespan.toFixed(1)),
    maxLifespanDays: lifespanDaysList.length ? Math.round(Math.max(...lifespanDaysList)) : 0,
    contentAnatomy,
    cumUniqueByMonth,
    hapaxCount,
    totalTokens,
    longestWords,
    topBigrams: getTopWords(bigramCounter, 8).map(([phrase, count]) => ({ phrase, count })),
    vaultYears,
    longestDrySpell,
    noteSizeBuckets,
    noteStyles,
    taskTopWords: getTopWords(taskWordCounter, 10).map(([word, count]) => ({ word, count })),
    untitledNotes,
    titleTopWords: getTopWords(titleWordCounter, 8).map(([word, count]) => ({ word, count })),
    avgWordsPerNote: noteHandles.length ? Math.round(totalStats.totalWords / noteHandles.length) : 0,
    cloudWords,
    // The viewer's top-words widget renders at most 10 rows; ship only that many
    // to keep the embedded payload small. The markdown report has its own list.
    reportTopWords: getTopWords(globalCounter, Math.min(topWords || DEFAULT_TOP_WORDS, 10)).map(([word, count]) => ({ word, count })),
    monthlyTopWord: monthlyCounters.map((counter) => {
      const top = getTopWords(counter, 1);
      return top.length ? top[0][0] : null;
    }),
    busiestMonth: totalStats.totalWords > 0 ? { index: busiestMonthIndex, name: MONTH_NAMES[busiestMonthIndex], wordCount: monthlyStats[busiestMonthIndex].wordCount } : null,
    dominantWord: cloudWords.length ? { word: cloudWords[0].word, count: cloudWords[0].count } : null,
    longestNotes: [...noteDetails].sort((a, b) => b.wordCount - a.wordCount).slice(0, 5),
    mostTaskedNotes: noteDetails.filter((n) => n.taskTotal > 0).sort((a, b) => b.taskTotal - a.taskTotal).slice(0, 5),
    tagBreakdown: Object.entries(tagCounter).filter(([tag]) => !tag.startsWith("-")).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([tag, count]) => ({ tag, count })),
    firstNote,
    lastNote
  };
}

// anp-20-ytd-wrapped/lib/constants/fillerWords.js
var FILLER_WORDS = /* @__PURE__ */ new Set([
  // articles & determiners
  "a",
  "an",
  "the",
  "this",
  "that",
  "these",
  "those",
  "each",
  "every",
  "some",
  "any",
  "no",
  "none",
  "all",
  "both",
  "either",
  "neither",
  "another",
  "other",
  "others",
  "own",
  "same",
  "such",
  // pronouns (incl. possessive, objective, reflexive)
  "i",
  "you",
  "he",
  "she",
  "it",
  "we",
  "they",
  "me",
  "him",
  "her",
  "them",
  "us",
  "my",
  "your",
  "his",
  "its",
  "our",
  "their",
  "mine",
  "yours",
  "hers",
  "ours",
  "theirs",
  "myself",
  "yourself",
  "himself",
  "herself",
  "itself",
  "ourselves",
  "yourselves",
  "themselves",
  "who",
  "whom",
  "whose",
  "which",
  "what",
  "where",
  "when",
  "why",
  "how",
  // be / have / do + modals
  "am",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "have",
  "has",
  "had",
  "having",
  "do",
  "does",
  "did",
  "doing",
  "done",
  "will",
  "shall",
  "can",
  "could",
  "would",
  "should",
  "might",
  "may",
  "must",
  // contraction fragments (apostrophes are stripped by the tokenizer: don't -> don t)
  "don",
  "doesn",
  "didn",
  "isn",
  "aren",
  "wasn",
  "weren",
  "hasn",
  "haven",
  "hadn",
  "won",
  "wouldn",
  "shouldn",
  "couldn",
  "mustn",
  "needn",
  "shan",
  "ain",
  "ll",
  "re",
  "ve",
  // conjunctions & subordinators
  "and",
  "or",
  "but",
  "nor",
  "if",
  "then",
  "than",
  "so",
  "because",
  "since",
  "although",
  "though",
  "while",
  "whereas",
  "whether",
  "unless",
  "until",
  "till",
  "whenever",
  "wherever",
  "however",
  "therefore",
  "thus",
  "hence",
  "moreover",
  "furthermore",
  "nevertheless",
  "nonetheless",
  "instead",
  "otherwise",
  "meanwhile",
  // prepositions
  "of",
  "in",
  "on",
  "at",
  "to",
  "for",
  "with",
  "by",
  "from",
  "as",
  "into",
  "onto",
  "upon",
  "over",
  "under",
  "above",
  "below",
  "between",
  "among",
  "through",
  "against",
  "within",
  "without",
  "during",
  "before",
  "after",
  "up",
  "down",
  "out",
  "off",
  "away",
  "around",
  "along",
  "across",
  "behind",
  "beyond",
  "beside",
  "besides",
  "beneath",
  "toward",
  "towards",
  "per",
  "via",
  "about",
  "against",
  "despite",
  // quantifiers & discourse fillers
  "few",
  "many",
  "much",
  "most",
  "more",
  "less",
  "lot",
  "lots",
  "several",
  "anyway",
  "anywhere",
  "everywhere",
  "nowhere",
  "somewhere",
  "elsewhere",
  "really",
  "actually",
  "basically",
  "literally",
  "simply",
  "quite",
  "rather",
  "pretty",
  "very",
  "just",
  "only",
  "also",
  "even",
  "still",
  "already",
  "yet",
  "ever",
  "again",
  "further",
  "once",
  "too",
  "now",
  "here",
  "there",
  "like",
  "unlike"
]);
var FORMATTING_WORDS = /* @__PURE__ */ new Set([
  // Amplenote internal comment/markup vocabulary
  "cyclecolor",
  "backgroundcyclecolor",
  "colwidth",
  "collapsed",
  "cell",
  "mark",
  "style",
  "color",
  "colour",
  "undefined",
  "victoryvalue",
  "completedat",
  "dismissedat",
  // generic HTML tag / attribute words leaking from raw markup
  "div",
  "span",
  "href",
  "src",
  "class",
  "img",
  "br",
  "meta",
  "html",
  "htm",
  "true",
  "false",
  "null",
  // URL / file fragments
  "https",
  "http",
  "www",
  "com",
  "org",
  "net",
  "io",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "svg",
  "pdf",
  "mp3",
  "mp4",
  "zip",
  "md",
  "markdown",
  "json",
  "yaml",
  "yml",
  "csv",
  "uuid",
  // app name + table-formula residue that only comes from generated markup
  "amplenote",
  "sum"
]);
var EXCLUSION_WORDS = /* @__PURE__ */ new Set([...FILLER_WORDS, ...FORMATTING_WORDS]);

// anp-20-ytd-wrapped/lib/utils/tagUtils.js
function parseTags(tagNames) {
  return String(tagNames ?? "").split(",").map((tag) => tag.trim()).filter(Boolean);
}

// anp-20-ytd-wrapped/lib/features/viewerSettings.js
async function resolveViewerSettings(app, overrides = {}) {
  const existing = await getExistingSettings(app);
  let year = parseInt(overrides.year ?? existing.existingYear, 10);
  if (!Number.isFinite(year) || year < 1900 || year > 2100) {
    year = (/* @__PURE__ */ new Date()).getFullYear();
  }
  let topWords = parseInt(overrides.topWords ?? existing.existingTopWords, 10);
  if (!Number.isFinite(topWords) || topWords < 1) {
    topWords = DEFAULT_TOP_WORDS;
  }
  topWords = Math.min(topWords, MAX_TOP_WORDS_SETTING);
  const tagNames = String(overrides.tagNames ?? existing.existingTags ?? "");
  const excludeWordsStr = String(overrides.excludeWords ?? existing.existingExcludeWords ?? "");
  const tagsArray = parseTags(tagNames);
  const excludeSet = /* @__PURE__ */ new Set([...EXCLUSION_WORDS, ...parseExcludeWords(excludeWordsStr)]);
  return { year, topWords, tagNames, tagsArray, excludeWordsStr, excludeSet };
}

// anp-20-ytd-wrapped/lib/features/renderEmbed.js
async function handleRenderEmbed(app) {
  try {
    const isDark = app.context && app.context.lightDarkMode === "dark";
    const loadingBg = isDark ? "#15120f" : "#faf6ee";
    const loadingInk = isDark ? "#f3ead9" : "#211c15";
    const loadingMuted = isDark ? "#b8ab94" : "#675b4c";
    const loadingAccent = isDark ? "#e07b39" : "#c2571b";
    setEmbedLoadingHtml(
      app,
      `<style>
        .ytd-loading { color-scheme: ${isDark ? "dark" : "light"}; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 48px 24px; text-align: center; background: ${loadingBg}; color: ${loadingInk}; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; }
        .ytd-ring { width: 52px; height: 52px; border-radius: 50%; border: 3.5px solid ${isDark ? "rgba(214,192,150,.18)" : "rgba(128,110,80,.2)"}; border-top-color: ${loadingAccent}; animation: ytdSpin .8s linear infinite; }
        @keyframes ytdSpin { to { transform: rotate(360deg); } }
        .ytd-loading-title { font-size: 23px; font-weight: 600; letter-spacing: -.01em; font-family: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; }
        .ytd-loading-msg { color: ${loadingMuted}; font-style: italic; font-size: 14.5px; min-height: 1.4em; animation: ytdPulse 1.1s ease-in-out infinite; }
        @keyframes ytdPulse { 0%, 100% { opacity: .6; } 50% { opacity: 1; } }
        .ytd-bar { width: min(320px, 80%); height: 5px; border-radius: 999px; background: ${isDark ? "rgba(214,192,150,.16)" : "rgba(128,110,80,.18)"}; overflow: hidden; }
        .ytd-bar span { display: block; width: 40%; height: 100%; border-radius: 999px; background: linear-gradient(90deg, #ffd9a0, ${loadingAccent}, #ff5f7a); animation: ytdSlide 1.2s ease-in-out infinite; }
        @keyframes ytdSlide { 0% { transform: translateX(-110%); } 100% { transform: translateX(280%); } }
        .ytd-loading-note { color: ${loadingMuted}; font-size: 12.5px; }
        @media (prefers-reduced-motion: reduce) { .ytd-ring { animation-duration: 1.8s; } .ytd-loading-msg, .ytd-bar span { animation: none; } .ytd-bar span { width: 100%; } }
      </style>
      <div class="ytd-loading">
        <div class="ytd-ring"></div>
        <div class="ytd-loading-title">Analyzing your year locally\u2026</div>
        <div class="ytd-loading-msg" id="ytdLoadingMsg">Reading this year's notes\u2026</div>
        <div class="ytd-bar"><span></span></div>
        <div class="ytd-loading-note">Everything stays on this device \u2014 nothing leaves your PC.</div>
      </div>
      <script>(function(){var msgs=["Reading this year's notes\\u2026","Counting every word\\u2026","Finding your themes\\u2026","Arranging your word cloud\\u2026"];var i=0;var el=document.getElementById("ytdLoadingMsg");if(!el)return;setInterval(function(){i=(i+1)%msgs.length;el.textContent=msgs[i];},1100);})();</script>`
    );
    const settings = await resolveViewerSettings(app);
    const data = await collectYearData(app, {
      year: settings.year,
      tagsArray: settings.tagsArray,
      excludeSet: settings.excludeSet,
      topWords: settings.topWords
    });
    const styleProperties = await getStyleProperties(app);
    return buildViewerHtml({
      theme: isDark ? "dark" : "light",
      data,
      styleProperties
    });
  } catch (error) {
    console.error("[YTDWrapped] renderEmbed error:", error);
    const message = escapeHtml(error && error.message ? error.message : String(error));
    return `<div style="padding:24px;font-family:sans-serif">
      <h2>Could not build your year in words</h2>
      <p>${message}</p>
      <p>Try reopening the viewer, or check the year/tags settings on the plugin note.</p>
    </div>`;
  }
}

// anp-20-ytd-wrapped/lib/features/monthlyReport.js
function buildMonthlyReportSection(formattedStats) {
  let finalResults = ``;
  let monthlyTrendText = ``;
  finalResults += `${formattedStats.summary}`;
  finalResults += `---`;
  finalResults += `
# <mark>**Monthly Breakdown:**<!-- {"cycleColor":"60"} --></mark>`;
  monthlyTrendText += `**Monthly Breakdown:**`;
  finalResults += `
| | | | | |`;
  finalResults += `
|-|-|-|-|-|`;
  finalResults += `
|**Month**|**Notes Created**|**Notes Last Updated**|**Task Count**|**Word Count**|`;
  formattedStats.monthlyBreakdown.forEach(({ month, stats }) => {
    monthlyTrendText += `
${month}: notesCreated: ${stats.notesCreated}, notesUpdated: ${stats.notesUpdated}, taskCount: ${stats.taskCount}, wordCount: ${stats.wordCount}`;
    finalResults += `
|**${month}**|${stats.notesCreated}|${stats.notesUpdated}|${stats.taskCount}|${stats.wordCount}|`;
  });
  finalResults += `
|**Total:**|=sum(above)|=sum(above)|=sum(above)|=sum(above)|`;
  finalResults += `
`;
  const monthlyTrendFootnote = `[Monthly Trend Text][^YTDW]
[^YTDW]: []()${monthlyTrendText}
`;
  finalResults += `

${monthlyTrendFootnote}`;
  return finalResults;
}

// anp-20-ytd-wrapped/lib/features/wordFrequency.js
async function analyzeWordFrequency(noteUUIDs, app, { topWordsToShow, year, topWords, tagNames, wordCounter: precomputedWordCounter, excludeSet }) {
  let wordCounter = precomputedWordCounter || /* @__PURE__ */ Object.create(null);
  if (!precomputedWordCounter) {
    const exclusions = excludeSet || EXCLUSION_WORDS;
    for (const uuid of noteUUIDs) {
      try {
        const content = await getNoteContent(app, uuid);
        addWordsToCounter(wordCounter, tokenizeForFrequency(content, exclusions));
      } catch (error) {
        console.error(`Error processing note ${uuid}:`, error);
      }
    }
  }
  const sortedWords = getTopWords(wordCounter, topWordsToShow);
  let section = ``;
  section += `---`;
  section += `
# <mark>**Word Frequency Analysis**<!-- {"cycleColor":"57"} --></mark>
`;
  section += `Showing top ${topWordsToShow} words.
`;
  const tableData = sortedWords.reduce((acc, [word, count]) => {
    acc.push(`| ${word} | ${count} |`);
    return acc;
  }, ["| | |", "|-|-|", "| **Word** | **Count** |"]);
  section += `${tableData.join("\n")}`;
  const uniqueWords = countUniqueWords(wordCounter);
  section += `

Total unique words found: ${uniqueWords}.

`;
  section += `---`;
  const pluginSettingUrl = getPluginSettingsUrl(app);
  section += `
> You can navigate to the [AN Plugin Settings](${pluginSettingUrl}) and update the parameters in the settings based on your requirements.
> This report is generated at: ${/* @__PURE__ */ new Date()}.
> *User Input Details:* **Year:** ${year}; **Limit:** ${topWords}; **Tags:** [${tagNames || "All"}]`;
  return section;
}

// anp-20-ytd-wrapped/lib/features/yearStats.js
var collectYearStats = async (noteHandlesz, app, year = (/* @__PURE__ */ new Date()).getFullYear(), excludeSet = EXCLUSION_WORDS) => {
  const wordCounter = /* @__PURE__ */ Object.create(null);
  const monthlyStats = Array(12).fill().map(() => ({
    notesCreated: 0,
    notesUpdated: 0,
    taskCount: 0,
    wordCount: 0
  }));
  let totalStats = {
    notesCreated: 0,
    notesUpdated: 0,
    totalTasks: 0,
    totalWords: 0
  };
  const records = await fetchNoteRecords(app, noteHandlesz, excludeSet);
  for (const { note, tasks, tasksFailed, wordCount, tokens, contentFailed } of records) {
    const createdDate = new Date(note.created);
    const updatedDate = new Date(note.updated);
    const createdYear = createdDate.getFullYear();
    const updatedYear = updatedDate.getFullYear();
    const createdMonth = createdDate.getMonth();
    if (createdYear === year) {
      monthlyStats[createdMonth].notesCreated++;
      totalStats.notesCreated++;
    }
    if (updatedYear === year) {
      monthlyStats[updatedDate.getMonth()].notesUpdated++;
      totalStats.notesUpdated++;
    }
    if (!tasksFailed) {
      const taskCount = tasks.length;
      if (createdYear === year) {
        monthlyStats[createdMonth].taskCount += taskCount;
      }
      totalStats.totalTasks += taskCount;
    }
    if (!contentFailed) {
      if (createdYear === year) {
        monthlyStats[createdMonth].wordCount += wordCount;
      }
      totalStats.totalWords += wordCount;
      if (createdYear === year) {
        addWordsToCounter(wordCounter, tokens);
      }
    }
  }
  return {
    year,
    monthlyStats,
    totalStats,
    wordCounter,
    // Helper function to get formatted stats
    getFormattedStats() {
      return {
        summary: `# <mark>**Year ${year} Summary:**<!-- {"cycleColor":"56"} --></mark>
| | |
|-|-|
|**Total Notes Created**|${totalStats.notesCreated}|
|**Total Notes Updated**|${totalStats.notesUpdated}|
|**Total Tasks**|${totalStats.totalTasks}|
|**Total Words**|${totalStats.totalWords}|

`,
        monthlyBreakdown: monthlyStats.map((stats, index) => ({
          month: MONTH_NAMES[index],
          stats
        }))
      };
    }
  };
};

// anp-20-ytd-wrapped/lib/features/ytdReport.js
async function runYtdWrapped(app, params) {
  if (!params || typeof params !== "object") {
    throw new Error("runYtdWrapped requires viewer params (zYear, topWords, tagNames).");
  }
  const { zYear, topWords, tagNames, excludeWords, imageDataUrl } = params;
  const tagsArray = parseTags(tagNames);
  const noteHandles = filterByCreatedYear(await fetchNoteHandles(app, tagsArray), zYear);
  const noteUUIDs = toUUIDs(noteHandles);
  const excludeSet = /* @__PURE__ */ new Set([...EXCLUSION_WORDS, ...parseExcludeWords(excludeWords)]);
  const yearEndStats = await collectYearStats(noteHandles, app, zYear, excludeSet);
  const formattedStats = yearEndStats.getFormattedStats();
  let finalResults = buildMonthlyReportSection(formattedStats);
  const topWordsToShow = topWords || DEFAULT_TOP_WORDS;
  finalResults += await analyzeWordFrequency(noteUUIDs, app, {
    topWordsToShow,
    year: zYear,
    topWords,
    tagNames,
    wordCounter: yearEndStats.wordCounter,
    excludeSet
  });
  const ytdwNoteName = buildReportNoteName();
  const ytdwnoteUUID = await createReportNote(app, ytdwNoteName, [REPORT_TAG]);
  let imageEmbedded = false;
  let reportContent = finalResults;
  if (imageDataUrl) {
    try {
      const imageUrl = await attachImageToNote(app, ytdwnoteUUID, imageDataUrl);
      if (imageUrl) {
        reportContent = `![](${imageUrl})

---

` + finalResults;
        imageEmbedded = true;
      }
    } catch (error) {
      console.error("[YTDWrapped] Could not embed poster image, saving text only:", error);
    }
  }
  try {
    await writeReportContent(app, ytdwnoteUUID, reportContent);
  } catch (error) {
    try {
      await deleteReportNote(app, ytdwnoteUUID);
    } catch (cleanupError) {
      console.error("[YTDWrapped] Could not clean up orphan report note:", cleanupError);
    }
    throw error;
  }
  return { noteUUID: ytdwnoteUUID, noteName: ytdwNoteName, imageEmbedded };
}

// anp-20-ytd-wrapped/lib/features/onEmbedCall.js
var NOTE_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
async function handleEmbedCall(app, action, payload = {}) {
  try {
    switch (action) {
      case EMBED_ACTIONS.OPEN_SETTINGS_PROMPT: {
        const existing = await getExistingSettings(app);
        const prompted = await promptForViewerSettings(app, existing);
        if (!prompted) {
          return { ok: true, cancelled: true };
        }
        if (!Number.isFinite(prompted.zYear) || prompted.zYear < 1900 || prompted.zYear > 2100) {
          return { ok: false, error: "Year must be a number between 1900 and 2100. Settings unchanged." };
        }
        const settings = await resolveViewerSettings(app, prompted);
        await saveSettings(app, {
          zYear: prompted.zYear,
          topWords: settings.topWords,
          tagNames: settings.tagNames,
          excludeWords: settings.excludeWordsStr
        });
        await rerenderEmbed(app);
        return { ok: true };
      }
      case EMBED_ACTIONS.SAVE_REPORT: {
        const settings = await resolveViewerSettings(app);
        const imageDataUrl = typeof payload.imageDataUrl === "string" ? payload.imageDataUrl : void 0;
        const { noteUUID, noteName, imageEmbedded } = await runYtdWrapped(app, {
          zYear: settings.year,
          topWords: settings.topWords,
          tagNames: settings.tagNames,
          excludeWords: settings.excludeWordsStr,
          imageDataUrl
        });
        return { ok: true, noteUUID, noteName, imageEmbedded: !!imageEmbedded };
      }
      case EMBED_ACTIONS.OPEN_NOTE: {
        const uuid = payload.noteUUID || payload.uuid;
        if (!uuid || typeof uuid !== "string" || !NOTE_ID_PATTERN.test(uuid)) {
          return { ok: false, error: "Missing or invalid note UUID." };
        }
        await openNote(app, uuid);
        return { ok: true };
      }
      default:
        return { ok: false, error: `Unknown action: ${String(action)}` };
    }
  } catch (error) {
    console.error(`[YTDWrapped] onEmbedCall (${action}) error:`, error);
    return { ok: false, error: error && error.message ? error.message : String(error) };
  }
}

// anp-20-ytd-wrapped/ytd-wrapped.js
var plugin = {
  // Opens the full-screen viewer (see launchYtdViewer in lib/features/launcher.js).
  appOption: launchYtdViewer,
  /**
   * Renders the full-screen viewer embed: loading placeholder, then the dashboard HTML.
   * @param {object} app - Amplenote API object.
   * @param {...*} args - Additional host arguments, forwarded to the render handler.
   * @returns {Promise<string>} - Viewer HTML document for the embed iframe.
   */
  async renderEmbed(app, ...args) {
    return handleRenderEmbed(app, ...args);
  },
  /**
   * Handles validated actions sent by the sandboxed viewer iframe (settings prompt, save report, open note).
   * @param {object} app - Amplenote API object.
   * @param {string} actionName - Action name from EMBED_ACTIONS (openSettingsPrompt | saveReport | openNote).
   * @param {object} [payload] - Action payload (e.g. noteUUID for openNote, imageDataUrl for saveReport).
   * @returns {Promise<{ok: boolean, cancelled?: boolean, error?: string, noteUUID?: string, noteName?: string, imageEmbedded?: boolean}>} - Bridge result object.
   */
  async onEmbedCall(app, actionName, payload) {
    return handleEmbedCall(app, actionName, payload);
  }
};
var ytd_wrapped_default = plugin;


return ytd_wrapped_default;
})()