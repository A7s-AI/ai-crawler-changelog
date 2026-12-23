#!/usr/bin/env node
/**
 * Import combined OpenAI IPv4 history (gptbot + searchbot + chatgpt-user) from a CC0 JSON export.
 * Writes incremental JSONL (`data/history/openai-combined-ipv4.jsonl`) where only line 1 contains
 * the full `prefixes` array and all subsequent lines store only `added`, `removed`, and counts.
 *
 * Usage:
 *   node scripts/import-openai-history.mjs --input /path/to/openai-ipv4-history.json
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { writeJsonAtomic, writeJsonl } from "./lib/fs-utils.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const OUT_HISTORY = path.join(REPO_ROOT, "data", "history", "openai-combined-ipv4.jsonl");
const OUT_META = path.join(REPO_ROOT, "data", "openai-combined-meta.json");
const CHART_START_DATE = "2025-02-25";

function parseArgs(argv) {
  let inputPath = "";
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--input" && argv[i + 1]) {
      inputPath = argv[++i];
    }
  }
  if (!inputPath) {
    throw new Error("Usage: node scripts/import-openai-history.mjs --input <path-to-json>");
  }
  return { inputPath: path.resolve(inputPath) };
}

function main() {
  const { inputPath } = parseArgs(process.argv.slice(2));
  const raw = JSON.parse(fs.readFileSync(inputPath, "utf8"));
  if (!raw || !Array.isArray(raw.events) || raw.events.length === 0) {
    throw new Error("Input JSON must contain a non-empty `events` array.");
  }

  const events = [...raw.events].sort((a, b) => (a.first_seen < b.first_seen ? -1 : a.first_seen > b.first_seen ? 1 : 0));

  const records = [];
  const jumpNodes = [];
  let prevIpCount = null;

  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    const date = String(ev.first_seen).slice(0, 10);
    const ipCount = Number(ev.ipv4_addresses);
    const prefixCount = Number(ev.prefix_count);
    const added = Array.isArray(ev.added) ? [...ev.added].sort() : [];
    const removed = Array.isArray(ev.removed) ? [...ev.removed].sort() : [];
    const delta = prevIpCount === null ? 0 : ipCount - prevIpCount;

    const record = {
      date,
      timestamp: ev.first_seen,
      date_source: "source_first_seen",
      event_type: i === 0 ? "baseline" : "update",
      source_commit: ev.source_commit ?? null,
      prefix_count: prefixCount,
      ip_count: ipCount,
      ipv4_prefix_count: prefixCount,
      ipv6_prefix_count: 0,
      ipv6_count: "0",
      added,
      removed,
    };

    if (i === 0) {
      if (!Array.isArray(ev.prefixes) || ev.prefixes.length === 0) {
        throw new Error("First event must contain baseline `prefixes` array.");
      }
      record.prefixes = [...ev.prefixes].sort();
    }

    records.push(record);

    if (date >= CHART_START_DATE && delta >= 16_384) {
      jumpNodes.push({
        date,
        timestamp: ev.first_seen,
        ip_delta: delta,
        ip_count: ipCount,
        added,
        removed,
        source_commit: ev.source_commit ?? null,
      });
    }
    prevIpCount = ipCount;
  }

  writeJsonl(OUT_HISTORY, records);
  writeJsonAtomic(OUT_META, {
    feed_id: "openai-combined-ipv4",
    source: raw.source ?? "https://github.com/lord-alfred/ipranges (openai/ipv4.txt, CC0-1.0)",
    covers: raw.covers ?? "OpenAI published lists combined: gptbot.json, searchbot.json, chatgpt-user.json; IPv4 only",
    note: raw.note ?? "Dates are when the source repository first recorded the change, not when OpenAI made it.",
    chart_start_date: CHART_START_DATE,
    total_events: records.length,
    chart_events: records.filter((r) => r.date >= CHART_START_DATE).length,
    first_event_date: records[0].date,
    last_event_date: records.at(-1).date,
    last_ip_count: records.at(-1).ip_count,
    last_prefix_count: records.at(-1).prefix_count,
    major_jumps: jumpNodes,
  });

  console.log(
    JSON.stringify(
      {
        total_events: records.length,
        chart_events_since_start: records.filter((r) => r.date >= CHART_START_DATE).length,
        major_jumps: jumpNodes,
      },
      null,
      2
    )
  );
}

main();
