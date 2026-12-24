#!/usr/bin/env node
/**
 * Generate all derived artifacts from data/*.json and data/history/*.jsonl:
 * - assets/openai-combined-ipv4.svg
 * - QUOTES.md
 * - CHANGELOG.md
 * - changes.json
 * - feed.xml
 * - README.md
 * - README.zh-CN.md
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readJsonIfExists, readJsonl, writeJsonAtomic, writeTextAtomic } from "./lib/fs-utils.mjs";
import {
  buildChangeEvents,
  buildChangesJson,
  renderAtomFeedXml,
  renderChangelogMd,
  renderOpenAiCombinedSvg,
  renderQuotesMd,
  renderReadmeEn,
  renderReadmeZh,
} from "./lib/render.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

function loadAllHistory(historyDir) {
  const out = {};
  if (!fs.existsSync(historyDir)) return out;
  for (const name of fs.readdirSync(historyDir).sort()) {
    if (!name.endsWith(".jsonl")) continue;
    const feedId = name.slice(0, -".jsonl".length);
    out[feedId] = readJsonl(path.join(historyDir, name));
  }
  return out;
}

function main() {
  const generatedAt = new Date().toISOString();
  const botsDoc = readJsonIfExists(path.join(REPO_ROOT, "data", "bots.json"), { bots: [] });
  const feedsDoc = readJsonIfExists(path.join(REPO_ROOT, "data", "feeds.json"), { feeds: [] });
  const notesDoc = readJsonIfExists(path.join(REPO_ROOT, "data", "verified-notes.json"), { notes: [] });
  const trainingSignal = readJsonIfExists(path.join(REPO_ROOT, "data", "training-signal.json"), null);
  const openaiMeta = readJsonIfExists(path.join(REPO_ROOT, "data", "openai-combined-meta.json"), {});

  const bots = botsDoc.bots ?? [];
  const rawFeeds = feedsDoc.feeds ?? [];
  const verifiedNotes = notesDoc.notes ?? [];
  const historyByFeed = loadAllHistory(path.join(REPO_ROOT, "data", "history"));

  const feedMetaById = {
    "openai-combined-ipv4": {
      label: "OpenAI Combined (IPv4)",
      vendor: "OpenAI",
      source_url: "https://github.com/lord-alfred/ipranges",
    },
  };
  for (const f of rawFeeds) {
    feedMetaById[f.id] = { label: f.label, vendor: f.vendor, source_url: f.source_url ?? "" };
  }

  const events = buildChangeEvents(feedMetaById, historyByFeed);
  const latestTimestamp = events[0]?.timestamp ?? generatedAt;

  // Split Official List Date (creationTime) vs Last Observed Change (only real updates, empty on baseline-only feeds).
  const lastUpdateByFeed = {};
  for (const ev of events) {
    if (ev.event_type === "update" && !lastUpdateByFeed[ev.feed_id]) {
      lastUpdateByFeed[ev.feed_id] = ev.date;
    }
  }

  const feedsWithSnapshots = rawFeeds.map((f) => {
    const snap = readJsonIfExists(path.join(REPO_ROOT, "data", "ip", `${f.id}.json`), null);
    return {
      ...f,
      snapshot: snap,
      last_observed_change: lastUpdateByFeed[f.id] ?? "",
    };
  });

  const openaiHistory = historyByFeed["openai-combined-ipv4"] ?? [];
  const svg = renderOpenAiCombinedSvg(openaiHistory, openaiMeta);
  writeTextAtomic(path.join(REPO_ROOT, "assets", "openai-combined-ipv4.svg"), svg);

  const quotesMd = renderQuotesMd(bots, verifiedNotes, trainingSignal);
  writeTextAtomic(path.join(REPO_ROOT, "QUOTES.md"), quotesMd);

  const changesObj = buildChangesJson(events, {
    generatedAt: latestTimestamp,
    feedsCount: rawFeeds.filter((f) => f.enabled).length,
    botsCount: bots.length,
    verifiedNotes,
  });
  writeJsonAtomic(path.join(REPO_ROOT, "changes.json"), changesObj);

  const changelogMd = renderChangelogMd(events, { generatedAt: latestTimestamp, verifiedNotes });
  writeTextAtomic(path.join(REPO_ROOT, "CHANGELOG.md"), changelogMd);

  const atomXml = renderAtomFeedXml(events, { generatedAt: latestTimestamp, verifiedNotes });
  writeTextAtomic(path.join(REPO_ROOT, "feed.xml"), atomXml);

  const readmeEn = renderReadmeEn({
    bots,
    feeds: feedsWithSnapshots,
    events,
    verifiedNotes,
    openaiMeta,
    trainingSignal,
  });
  writeTextAtomic(path.join(REPO_ROOT, "README.md"), readmeEn);

  const readmeZh = renderReadmeZh({
    bots,
    feeds: feedsWithSnapshots,
    events,
    verifiedNotes,
    openaiMeta,
    trainingSignal,
  });
  writeTextAtomic(path.join(REPO_ROOT, "README.zh-CN.md"), readmeZh);

  console.log(
    JSON.stringify(
      {
        built_at: generatedAt,
        events: events.length,
        openai_combined_points: openaiHistory.length,
        outputs: [
          "assets/openai-combined-ipv4.svg",
          "QUOTES.md",
          "changes.json",
          "CHANGELOG.md",
          "feed.xml",
          "README.md",
          "README.zh-CN.md",
        ],
      },
      null,
      2
    )
  );
}

main();
