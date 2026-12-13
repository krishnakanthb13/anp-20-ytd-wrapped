/**
 * @file renderEmbed.js
 * @description Host side of the full-screen viewer: shows a loading placeholder,
 * collects the year data locally, and returns the viewer HTML.
 */

import { getStyleProperties, setEmbedLoadingHtml } from "../api/viewerApi.js";
import { escapeHtml } from "../utils/htmlUtils.js";
import { buildViewerHtml } from "../ui/viewerTemplate.js";
import { collectYearData } from "./collectYearData.js";
import { resolveViewerSettings } from "./viewerSettings.js";

/**
 * @param {object} app - Amplenote API object.
 * @returns {Promise<string>} - Viewer HTML.
 */
export async function handleRenderEmbed(app) {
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
        <div class="ytd-loading-title">Analyzing your year locally…</div>
        <div class="ytd-loading-msg" id="ytdLoadingMsg">Reading this year's notes…</div>
        <div class="ytd-bar"><span></span></div>
        <div class="ytd-loading-note">Everything stays on this device — nothing leaves your PC.</div>
      </div>
      <script>(function(){var msgs=["Reading this year's notes\\u2026","Counting every word\\u2026","Finding your themes\\u2026","Arranging your word cloud\\u2026"];var i=0;var el=document.getElementById("ytdLoadingMsg");if(!el)return;setInterval(function(){i=(i+1)%msgs.length;el.textContent=msgs[i];},1100);})();</script>`
    );

    const settings = await resolveViewerSettings(app);
    const data = await collectYearData(app, {
      year: settings.year,
      tagsArray: settings.tagsArray,
      excludeSet: settings.excludeSet,
      topWords: settings.topWords,
    });
    const styleProperties = await getStyleProperties(app);

    return buildViewerHtml({
      theme: app.context && app.context.lightDarkMode === "dark" ? "dark" : "light",
      data,
      styleProperties,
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
