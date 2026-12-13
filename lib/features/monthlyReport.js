/**
 * @file monthlyReport.js
 * @description Builds the summary + monthly breakdown section of the YTD Wrapper report.
 */

/**
 * Builds the year summary, monthly table, totals row, and monthly trend footnote.
 * @param {{summary: string, monthlyBreakdown: Array<{month: string, stats: object}>}} formattedStats
 * @returns {string} - Markdown section.
 */
export function buildMonthlyReportSection(formattedStats) {
  let finalResults = ``;
  let monthlyTrendText = ``;

  finalResults += `${formattedStats.summary}`;
  finalResults += `---`;
  finalResults += `\n# <mark style="color:undefined;">**Monthly Breakdown:**<!-- {"cycleColor":"60"} --></mark>`;
  monthlyTrendText += `**Monthly Breakdown:**`;
  finalResults += `\n| | | | | |`;
  finalResults += `\n|-|-|-|-|-|`;
  finalResults += `\n|**Month**|**Notes Created**|**Notes Last Updated**|**Task Count**|**Word Count**|`; 

  formattedStats.monthlyBreakdown.forEach(({ month, stats }) => {
    monthlyTrendText += `\n${month}: notesCreated: ${stats.notesCreated}, notesUpdated: ${stats.notesUpdated}, taskCount: ${stats.taskCount}, wordCount: ${stats.wordCount}`;
    finalResults += `\n|**${month}**|${stats.notesCreated}|${stats.notesUpdated}|${stats.taskCount}|${stats.wordCount}|`;
  });

  finalResults += `\n|**Total:**|=sum(above)|=sum(above)|=sum(above)|=sum(above)|`;

  finalResults += `\n`;
  const monthlyTrendFootnote = `[Monthly Trend Text][^YTDW]
[^YTDW]: []()${monthlyTrendText}
`;

  finalResults += `\n\n${monthlyTrendFootnote}`;

  return finalResults;
}
