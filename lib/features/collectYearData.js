/**
 * @file collectYearData.js
 * @description Single-pass, fully local aggregation for the full-screen viewer.
 * Fetches each in-year note's content and tasks exactly once (via the shared
 * noteRecords fetcher) and derives the word cloud, monthly rhythm/themes,
 * superlatives, tag breakdown, and task completion stats. Calls `app` only via the
 * api/ wrappers. Nothing leaves the device: no network calls anywhere in this module.
 */

import { fetchNoteHandles } from "../api/notesApi.js";
import {
  CLOUD_DETAIL_NOTE_LIMIT,
  CLOUD_DETAIL_WORD_LIMIT,
  DEFAULT_TOP_WORDS,
  MAX_CLOUD_RENDER_WORDS,
  MAX_CLOUD_WORDS,
  MONTH_NAMES,
} from "../constants/defaults.js";
import { dayDiff, dayKeyToIndex, filterByCreatedYear, localDayKey, localYear } from "../utils/dateUtils.js";
import { addWordsToCounter, countUniqueWords, getTopWords, tokenizeForFrequency } from "../utils/wordUtils.js";
import { fetchNoteRecords } from "./noteRecords.js";

/**
 * Collects everything the year-end viewer displays for one year.
 * @param {object} app - Amplenote API object.
 * @param {{year: number, tagsArray: string[], excludeSet: Set<string>, topWords: number}} params
 * @returns {Promise<object>} - JSON-serializable payload for the viewer template.
 */
export async function collectYearData(app, { year, tagsArray, excludeSet, topWords }) {
  const allHandles = await fetchNoteHandles(app, tagsArray);
  const noteHandles = filterByCreatedYear(allHandles, year);

  // Vault timeline: notes per creation year across every fetched handle
  // (deduped by uuid — multi-tag fetches can repeat a note). Zero extra fetches.
  const vaultYearCounts = {};
  {
    const seenVault = new Set();
    for (const handle of allHandles) {
      if (!handle || !handle.uuid || seenVault.has(handle.uuid)) continue;
      seenVault.add(handle.uuid);
      const handleYear = localYear(handle.created);
      if (Number.isFinite(handleYear)) vaultYearCounts[handleYear] = (vaultYearCounts[handleYear] || 0) + 1;
    }
  }
  const vaultYears = Object.entries(vaultYearCounts)
    .map(([y, count]) => ({ year: parseInt(y, 10), count }))
    .sort((a, b) => a.year - b.year);

  const monthlyStats = Array(12).fill().map(() => ({
    notesCreated: 0,
    notesUpdated: 0,
    taskCount: 0,
    wordCount: 0,
  }));
  // Null-prototype counters throughout: words like "constructor" must not
  // read inherited Object.prototype properties when incremented.
  const monthlyCounters = Array(12).fill().map(() => Object.create(null));
  const globalCounter = Object.create(null);
  // word -> { notesCount, notes: Map(uuid -> {uuid, name, created, count}) }, size-capped
  const wordDetail = new Map();
  const writingDaySet = new Set();
  const dailyWordCounts = Object.create(null);
  const tagCounter = Object.create(null);
  const noteDetails = [];

  // Free-data visuals, all derived from payloads already fetched in this pass:
  // writing clock (Mon-first [weekday][hour] created/updated events), task richness
  // (Eisenhower quadrant, victory points, completion time), sharing flags, note
  // lifespans, and markdown content anatomy.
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
  // Word-lab + shape extras: bigrams, task/title vocabularies, note styles.
  const bigramCounter = Object.create(null);
  const taskWordCounter = Object.create(null);
  const titleWordCounter = Object.create(null);
  let untitledNotes = 0;
  const noteStyles = { Prose: 0, Lists: 0, Tables: 0, Code: 0 };

  const totalStats = {
    notesCreated: 0,
    notesUpdated: 0,
    totalTasks: 0,
    tasksDone: 0,
    tasksDismissed: 0,
    tasksOpen: 0,
    totalWords: 0,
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
  // Task timestamps arrive as Unix seconds or milliseconds depending on surface.
  const taskTsMs = (ts) => (ts == null || !Number.isFinite(ts) ? null : ts < 1e12 ? ts * 1000 : ts);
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

      const perNoteCounter = Object.create(null);
      addWordsToCounter(perNoteCounter, tokens);
      for (let t = 0; t + 1 < tokens.length; t++) {
        const pair = tokens[t] + " " + tokens[t + 1];
        bigramCounter[pair] = (bigramCounter[pair] || 0) + 1;
      }

      // Note style: dominant line type wins over plain prose lines.
      {
        let listLines = 0, tableLines = 0, codeLines = 0, proseLines = 0, inFence = false;
        for (const line of markdown.split("\n")) {
          const trimmed = line.trim();
          if (/^```/.test(trimmed)) { inFence = !inFence; codeLines++; continue; }
          if (inFence) { if (trimmed) codeLines++; continue; }
          if (!trimmed) continue;
          if (/^\s*\|/.test(line)) tableLines++;
          else if (/^\s*(?:[-*+]|\d+\.)\s/.test(line)) listLines++;
          else proseLines++;
        }
        const signals = [["Code", codeLines], ["Lists", listLines], ["Tables", tableLines]]
          .sort((a, b) => b[1] - a[1]);
        noteStyles[signals[0][1] > proseLines ? signals[0][0] : "Prose"]++;
      }

      for (const [word, count] of Object.entries(perNoteCounter)) {
        globalCounter[word] = (globalCounter[word] || 0) + count;
        monthlyCounters[createdMonth][word] = (monthlyCounters[createdMonth][word] || 0) + count;

        let detail = wordDetail.get(word);
        if (!detail && wordDetail.size < CLOUD_DETAIL_WORD_LIMIT) {
          detail = { notesCount: 0, notes: new Map() };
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
      tasksOpen: taskTotal - tasksDone - tasksDismissed,
    });
  }

  totalStats.tasksOpen = totalStats.totalTasks - totalStats.tasksDone - totalStats.tasksDismissed;

  const byCreatedAsc = [...noteHandles].sort((a, b) => new Date(a.created) - new Date(b.created));
  const firstNote = byCreatedAsc.length
    ? { uuid: byCreatedAsc[0].uuid, name: byCreatedAsc[0].name || "Untitled Note", created: byCreatedAsc[0].created }
    : null;
  const lastNote = byCreatedAsc.length
    ? { uuid: byCreatedAsc[byCreatedAsc.length - 1].uuid, name: byCreatedAsc[byCreatedAsc.length - 1].name || "Untitled Note", created: byCreatedAsc[byCreatedAsc.length - 1].created }
    : null;

  const cloudWords = getTopWords(globalCounter, MAX_CLOUD_WORDS).map(([word, count], rank) => {
    const detail = wordDetail.get(word);
    return {
      word,
      count,
      notesCount: detail ? detail.notesCount : 0,
      months: monthlyCounters.map(counter => counter[word] || 0),
      // Per-note detail only ships for renderable ranks; the 10k pool stays lean.
      notes: detail && rank < MAX_CLOUD_RENDER_WORDS
        ? [...detail.notes.values()].sort((a, b) => b.count - a.count).slice(0, CLOUD_DETAIL_NOTE_LIMIT)
        : [],
    };
  });

  let busiestMonthIndex = 0;
  monthlyStats.forEach((stats, i) => {
    if (stats.wordCount > monthlyStats[busiestMonthIndex].wordCount) busiestMonthIndex = i;
  });

  // Heatmap helpers: busiest single day + longest run of consecutive writing days.
  let busiestDay = null;
  for (const [day, words] of Object.entries(dailyWordCounts)) {
    if (!busiestDay || words > busiestDay.wordCount) busiestDay = { date: day, wordCount: words };
  }
  // Streak uses the same day set as `writingDays` (created OR updated), so an
  // edit-only day counts as a writing day instead of silently breaking the streak.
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

  // Vocabulary growth: cumulative distinct words seen up to each month's end.
  const cumUniqueByMonth = [];
  {
    const seenWords = new Set();
    monthlyCounters.forEach(counter => {
      Object.keys(counter).forEach(word => seenWords.add(word));
      cumUniqueByMonth.push(seenWords.size);
    });
  }
  // Word-lab totals: hapax legomena (used once) and total kept tokens.
  let hapaxCount = 0;
  let totalTokens = 0;
  for (const count of Object.values(globalCounter)) {
    totalTokens += count;
    if (count === 1) hapaxCount++;
  }
  const longestWords = Object.entries(globalCounter)
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[0].length - a[0].length || b[1] - a[1])
    .slice(0, 5)
    .map(([word, count]) => ({ word, count }));
  // Longest dry spell between writing days (and the comeback day after it).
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
    { label: "Short · <100", count: 0 },
    { label: "Medium · 100–499", count: 0 },
    { label: "Long · 500–1,999", count: 0 },
    { label: "Epic · 2,000+", count: 0 },
  ];
  for (const detail of noteDetails) {
    if (detail.wordCount < 100) noteSizeBuckets[0].count++;
    else if (detail.wordCount < 500) noteSizeBuckets[1].count++;
    else if (detail.wordCount < 2000) noteSizeBuckets[2].count++;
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
    monthlyTopWord: monthlyCounters.map(counter => {
      const top = getTopWords(counter, 1);
      return top.length ? top[0][0] : null;
    }),
    busiestMonth: totalStats.totalWords > 0
      ? { index: busiestMonthIndex, name: MONTH_NAMES[busiestMonthIndex], wordCount: monthlyStats[busiestMonthIndex].wordCount }
      : null,
    dominantWord: cloudWords.length ? { word: cloudWords[0].word, count: cloudWords[0].count } : null,
    longestNotes: [...noteDetails].sort((a, b) => b.wordCount - a.wordCount).slice(0, 5),
    mostTaskedNotes: noteDetails.filter(n => n.taskTotal > 0).sort((a, b) => b.taskTotal - a.taskTotal).slice(0, 5),
    tagBreakdown: Object.entries(tagCounter)
      .filter(([tag]) => !tag.startsWith("-"))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count })),
    firstNote,
    lastNote,
  };
}
