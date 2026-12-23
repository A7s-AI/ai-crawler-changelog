#!/usr/bin/env node
/**
 * Resumable polite Wayback Machine backfiller.
 * - Strictly serial: 1 URL at a time, >= 10.5s between every outbound Wayback request
 * - Caches raw responses under .cache/wayback/ (excluded from git and release tarball)
 * - Uses CDX `collapse=digest` to avoid duplicate snapshots
 * - Labels every historical record honestly as `date_source: "wayback_first_seen"`
 * - Writes incremental JSONL history (only baseline line 1 stores full `prefixes`)
 */

import path from "node:path";
import { fileURLToPath } from "node:url";
import { readJsonIfExists, writeJsonAtomic, readJsonl, writeJsonl } from "./lib/fs-utils.mjs";
import { extractRawPrefixes, normalizePrefixes, summarizePrefixes, diffPrefixes } from "./lib/cidr.mjs";
import { reconstructLatestPrefixes } from "./lib/history.mjs";
import { PoliteWaybackClient, waybackTimestampToDate, waybackTimestampToIso } from "./lib/wayback.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const TARGETS = [
  { id: "openai-chatgpt-user", url: "https://openai.com/chatgpt-user.json", from: "202401" },
  { id: "openai-gptbot", url: "https://openai.com/gptbot.json", from: "202310" },
  { id: "openai-searchbot", url: "https://openai.com/searchbot.json", from: "202411" },
  {
    id: "google-special-crawlers",
    url: "https://developers.google.com/static/crawling/ipranges/special-crawlers.json",
    from: "202304",
  },
];

function parseCli(argv) {
  const opts = { feeds: null, maxSnapshots: 12, cdxOnly: false, minIntervalMs: 11_000 };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--feed" && argv[i + 1]) {
      opts.feeds = argv[++i].split(",").map((s) => s.trim()).filter(Boolean);
    } else if (argv[i] === "--max-snapshots" && argv[i + 1]) {
      opts.maxSnapshots = Math.max(1, Number(argv[++i]) || 12);
    } else if (argv[i] === "--cdx-only") {
      opts.cdxOnly = true;
    } else if (argv[i] === "--interval-ms" && argv[i + 1]) {
      opts.minIntervalMs = Math.max(10_500, Number(argv[++i]) || 11_000);
    }
  }
  return opts;
}

function selectRepresentative(rows, maxCount) {
  if (rows.length <= maxCount) return rows;
  if (maxCount === 1) return [rows[0]];
  const chosen = new Map();
  for (let i = 0; i < maxCount; i++) {
    const idx = Math.round((i * (rows.length - 1)) / (maxCount - 1));
    chosen.set(rows[idx].timestamp, rows[idx]);
  }
  return [...chosen.values()].sort((a, b) => (a.timestamp < b.timestamp ? -1 : 1));
}

function mergeIncrementalHistory(feedId, newSnapshots) {
  const histPath = path.join(REPO_ROOT, "data", "history", `${feedId}.jsonl`);
  const existing = readJsonl(histPath);

  // Reconstruct full prefix states for any existing records before merging chronologically.
  const expandedByKey = new Map();
  let running = new Set();
  for (const r of existing) {
    if (Array.isArray(r.prefixes)) {
      running = new Set(r.prefixes);
    } else {
      for (const rem of r.removed ?? []) running.delete(rem);
      for (const add of r.added ?? []) running.add(add);
    }
    const key = `${r.date_source}:${r.timestamp ?? r.date}`;
    expandedByKey.set(key, { rec: r, full: normalizePrefixes([...running]) });
  }
  for (const s of newSnapshots) {
    const key = `${s.date_source}:${s.timestamp ?? s.date}`;
    expandedByKey.set(key, { rec: s, full: s.prefixes });
  }

  const ordered = [...expandedByKey.values()].sort((a, b) => {
    const ka = a.rec.timestamp ?? a.rec.date;
    const kb = b.rec.timestamp ?? b.rec.date;
    return ka < kb ? -1 : ka > kb ? 1 : 0;
  });

  // Emit incremental JSONL: ONLY the first line includes `prefixes`.
  const finalRecords = [];
  let prev = null;
  for (let i = 0; i < ordered.length; i++) {
    const { rec, full } = ordered[i];
    const { added, removed } = prev ? diffPrefixes(prev, full) : { added: [], removed: [] };
    const clean = {
      date: rec.date,
      timestamp: rec.timestamp ?? `${rec.date}T00:00:00Z`,
      date_source: rec.date_source,
      event_type: i === 0 ? "baseline" : "update",
      digest: rec.digest ?? null,
      creation_time: rec.creation_time ?? null,
      prefix_count: rec.prefix_count,
      ip_count: rec.ip_count,
      ipv4_prefix_count: rec.ipv4_prefix_count,
      ipv6_prefix_count: rec.ipv6_prefix_count,
      ipv6_count: rec.ipv6_count,
      added,
      removed,
    };
    if (i === 0) clean.prefixes = full;
    finalRecords.push(clean);
    prev = full;
  }

  // Sanity check round-trip reconstruction matches latest expected snapshot.
  const latest = reconstructLatestPrefixes(finalRecords);
  if (ordered.length > 0 && latest && latest.length !== ordered.at(-1).full.length) {
    throw new Error(`History reconstruction mismatch for ${feedId}`);
  }
  writeJsonl(histPath, finalRecords);
  return finalRecords;
}

async function main() {
  const opts = parseCli(process.argv.slice(2));
  const client = new PoliteWaybackClient({
    cacheDir: path.join(REPO_ROOT, ".cache", "wayback"),
    minIntervalMs: opts.minIntervalMs,
  });

  const summaryPath = path.join(REPO_ROOT, "data", "wayback-summary.json");
  const prevSummary = readJsonIfExists(summaryPath, { updated_at: null, feeds: {} });
  const selectedTargets = opts.feeds ? TARGETS.filter((t) => opts.feeds.includes(t.id)) : TARGETS;

  for (const target of selectedTargets) {
    const entry = {
      source_url: target.url,
      from: target.from,
      cdx_unique_digests: null,
      fetched_snapshots: 0,
      remaining_snapshots: null,
      first_seen_timestamp: null,
      last_seen_timestamp: null,
      status: "ok",
      error: null,
    };

    try {
      const cdxRows = await client.queryCdx(target.url, { from: target.from });
      entry.cdx_unique_digests = cdxRows.length;
      entry.first_seen_timestamp = cdxRows[0]?.timestamp ?? null;
      entry.last_seen_timestamp = cdxRows.at(-1)?.timestamp ?? null;

      if (!opts.cdxOnly && cdxRows.length > 0) {
        const picked = selectRepresentative(cdxRows, opts.maxSnapshots);
        const snapshots = [];
        for (const row of picked) {
          const { text } = await client.fetchSnapshot(row.timestamp, row.original);
          const parsed = JSON.parse(text);
          const prefixes = normalizePrefixes(extractRawPrefixes(parsed));
          const stats = summarizePrefixes(prefixes);
          snapshots.push({
            date: waybackTimestampToDate(row.timestamp),
            timestamp: waybackTimestampToIso(row.timestamp),
            date_source: "wayback_first_seen",
            digest: row.digest,
            creation_time: parsed.creationTime ?? parsed.creation_time ?? null,
            prefix_count: stats.prefix_count,
            ip_count: stats.ip_count,
            ipv4_prefix_count: stats.ipv4_prefix_count,
            ipv6_prefix_count: stats.ipv6_prefix_count,
            ipv6_count: stats.ipv6_count,
            prefixes,
          });
          entry.fetched_snapshots += 1;
        }
        entry.remaining_snapshots = Math.max(0, cdxRows.length - entry.fetched_snapshots);
        mergeIncrementalHistory(target.id, snapshots);
      }
    } catch (err) {
      entry.status = "error";
      entry.error = err instanceof Error ? err.message : String(err);
    }

    prevSummary.feeds[target.id] = entry;
    prevSummary.updated_at = new Date().toISOString();
    writeJsonAtomic(summaryPath, prevSummary);
    console.log(JSON.stringify({ feed: target.id, ...entry }));
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
