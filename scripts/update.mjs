#!/usr/bin/env node
/**
 * Daily feed updater with:
 * - Bounded HTTP retries (1 initial + 3 retries with backoff)
 * - Guardrails against empty responses, bad JSON, invalid CIDRs, and >50% prefix drops
 * - Incremental JSONL history (baseline stores full prefixes; updates store added/removed only)
 * - Consecutive-day failure streak tracking (alerts only after 3 consecutive days of failure)
 * - De-noised docs hash baseline (zero git diff when nothing changed)
 * - SPA-shell tolerance for client-rendered help pages (e.g. Bing Webmaster Help FAQ)
 */

import path from "node:path";
import { fileURLToPath } from "node:url";
import { readJsonIfExists, writeJsonAtomic, readJsonl, writeJsonl } from "./lib/fs-utils.mjs";
import { summarizePrefixes, diffPrefixes } from "./lib/cidr.mjs";
import { validateFeedResponse } from "./lib/validate.mjs";
import { collectWatchedDocs, detectDocChanges } from "./lib/docs.mjs";
import { appendIncrementalSnapshot } from "./lib/history.mjs";
import { fetchWithRetry } from "./lib/retry.mjs";
import { recordFailure, recordSuccess } from "./lib/streak.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const FEEDS_PATH = path.join(REPO_ROOT, "data", "feeds.json");
const IP_DIR = path.join(REPO_ROOT, "data", "ip");
const HISTORY_DIR = path.join(REPO_ROOT, "data", "history");
const DOCS_STATE_PATH = path.join(REPO_ROOT, "data", "docs-state.json");
const WATCHED_DOCS_PATH = path.join(REPO_ROOT, "data", "watched-docs.json");
const STATUS_PATH = path.join(REPO_ROOT, "data", "status.json");
const STREAK_PATH = path.join(REPO_ROOT, "data", "failure-streak.json");
const BOTS_PATH = path.join(REPO_ROOT, "data", "bots.json");

const USER_AGENT = "ai-crawler-changelog/1.0 (+https://github.com/A7s-AI/ai-crawler-changelog)";

async function main() {
  const args = new Set(process.argv.slice(2));
  const skipDocs = args.has("--skip-docs");
  const docsOnly = args.has("--docs-only");
  const nowIso = new Date().toISOString();
  const dateStr = nowIso.slice(0, 10);

  const feedsConfig = readJsonIfExists(FEEDS_PATH, { feeds: [] });
  const streakState = readJsonIfExists(STREAK_PATH, {});
  const anomalies = [];
  const alertAnomalies = [];
  const updatedFeeds = [];
  const unchangedFeeds = [];
  const unavailableFeeds = [];

  if (!docsOnly) {
    for (const feed of feedsConfig.feeds) {
      if (!feed.enabled || !feed.source_url) {
        unavailableFeeds.push({ id: feed.id, reason: feed.unavailable_reason ?? "disabled" });
        continue;
      }

      const snapPath = path.join(IP_DIR, `${feed.id}.json`);
      const prevSnap = readJsonIfExists(snapPath, null);
      const previousPrefixes = prevSnap?.prefixes ?? null;

      let fetched;
      try {
        fetched = await fetchWithRetry(feed.source_url, {
          headers: {
            "user-agent": USER_AGENT,
            "accept": "application/json,text/plain,*/*",
          },
          timeoutMs: 20_000,
          retries: 3,
          baseDelayMs: 800,
        });
      } catch (err) {
        const reason = `${feed.id}: fetch failed after retries (${err instanceof Error ? err.message : String(err)})`;
        const streak = recordFailure(streakState, `feed:${feed.id}`, dateStr, reason);
        const item = { feed_id: feed.id, source_url: feed.source_url, reason, consecutive_days: streak.count };
        anomalies.push(item);
        if (streak.shouldAlert) alertAnomalies.push(item);
        continue;
      }

      const check = validateFeedResponse({
        feedId: feed.id,
        rawText: fetched.text,
        httpStatus: fetched.status,
        previousPrefixes,
      });

      if (!check.ok) {
        const streak = recordFailure(streakState, `feed:${feed.id}`, dateStr, check.reason);
        const item = {
          feed_id: feed.id,
          source_url: feed.source_url,
          reason: check.reason,
          consecutive_days: streak.count,
        };
        anomalies.push(item);
        if (streak.shouldAlert) alertAnomalies.push(item);
        continue;
      }

      // Success clears consecutive failure count immediately.
      recordSuccess(streakState, `feed:${feed.id}`);

      const summary = summarizePrefixes(check.prefixes);
      const prevDiff = previousPrefixes ? diffPrefixes(previousPrefixes, check.prefixes) : { added: [], removed: [] };
      const isInitial = !prevSnap;
      const isChanged = isInitial || prevDiff.added.length > 0 || prevDiff.removed.length > 0;

      if (isChanged) {
        writeJsonAtomic(snapPath, {
          feed_id: feed.id,
          vendor: feed.vendor,
          label: feed.label,
          source_url: feed.source_url,
          creation_time: check.creationTime,
          fetched_at: nowIso,
          prefix_count: summary.prefix_count,
          ipv4_prefix_count: summary.ipv4_prefix_count,
          ipv6_prefix_count: summary.ipv6_prefix_count,
          ip_count: summary.ip_count,
          ipv4_unmerged_count: summary.ipv4_unmerged_count,
          ipv6_count: summary.ipv6_count,
          prefixes: check.prefixes,
        });
      }

      const histPath = path.join(HISTORY_DIR, `${feed.id}.jsonl`);
      const existingHist = readJsonl(histPath);
      const histResult = appendIncrementalSnapshot(existingHist, {
        dateStr,
        timestampIso: nowIso,
        creationTime: check.creationTime,
        prefixes: check.prefixes,
        summary,
        dateSource: "official_live",
      });

      if (histResult.changed) {
        writeJsonl(histPath, histResult.nextRecords);
        updatedFeeds.push({
          id: feed.id,
          prefix_count: summary.prefix_count,
          ip_count: summary.ip_count,
          event_type: histResult.eventType,
          added: histResult.addedCount,
          removed: histResult.removedCount,
        });
      } else {
        unchangedFeeds.push(feed.id);
      }
    }
  }

  let docChanges = [];
  const docErrors = [];
  const alertDocErrors = [];
  const docSkipped = [];
  if (!skipDocs) {
    const botsData = readJsonIfExists(BOTS_PATH, { bots: [] });
    const watchedDocsData = readJsonIfExists(WATCHED_DOCS_PATH, { docs: [] });
    const watchedDocs = collectWatchedDocs(botsData, watchedDocsData);
    const prevDocsState = readJsonIfExists(DOCS_STATE_PATH, {});
    const fetchedDocs = [];
    for (const doc of watchedDocs) {
      try {
        const res = await fetchWithRetry(doc.url, {
          headers: {
            "user-agent": USER_AGENT,
            "accept": doc.json_fields
              ? "application/json,text/plain;q=0.5"
              : "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.5",
            "accept-language": "en-US,en;q=0.9",
          },
          timeoutMs: 15_000,
          retries: 3,
          baseDelayMs: 800,
        });
        if (res.ok && res.text.length > 0) {
          recordSuccess(streakState, `doc:${doc.id}`);
          fetchedDocs.push({
            id: doc.id,
            url: doc.url,
            text: res.text,
            spa_shell_tolerant: doc.spa_shell_tolerant,
            min_content_length: doc.min_content_length,
            json_fields: doc.json_fields,
          });
        } else if (doc.spa_shell_tolerant) {
          recordSuccess(streakState, `doc:${doc.id}`);
          docSkipped.push({
            id: doc.id,
            url: doc.url,
            reason: "spa_shell_tolerant_http_error",
            status: res.status,
          });
        } else {
          const reason = `${doc.id}: HTTP ${res.status} after retries`;
          const streak = recordFailure(streakState, `doc:${doc.id}`, dateStr, reason);
          const item = { id: doc.id, url: doc.url, status: res.status, reason, consecutive_days: streak.count };
          docErrors.push(item);
          if (streak.shouldAlert) alertDocErrors.push(item);
        }
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        if (doc.spa_shell_tolerant) {
          recordSuccess(streakState, `doc:${doc.id}`);
          docSkipped.push({
            id: doc.id,
            url: doc.url,
            reason: "spa_shell_tolerant_fetch_error",
            detail: errMsg,
          });
        } else {
          const reason = `${doc.id}: fetch failed after retries (${errMsg})`;
          const streak = recordFailure(streakState, `doc:${doc.id}`, dateStr, reason);
          const item = { id: doc.id, url: doc.url, error: reason, consecutive_days: streak.count };
          docErrors.push(item);
          if (streak.shouldAlert) alertDocErrors.push(item);
        }
      }
    }
    const { nextState, stateChanged, changes, skipped } = detectDocChanges(prevDocsState, fetchedDocs, nowIso);
    docChanges = changes;
    docSkipped.push(...skipped);
    if (stateChanged) {
      writeJsonAtomic(DOCS_STATE_PATH, nextState);
    }
  }

  writeJsonAtomic(STREAK_PATH, streakState);

  const status = {
    checked_at: nowIso,
    updated_feeds: updatedFeeds,
    unchanged_count: unchangedFeeds.length,
    unavailable_feeds: unavailableFeeds,
    anomalies,
    alert_anomalies: alertAnomalies,
    doc_changes: docChanges,
    doc_errors: docErrors,
    alert_doc_errors: alertDocErrors,
    doc_skipped: docSkipped,
  };
  writeJsonAtomic(STATUS_PATH, status);
  console.log(JSON.stringify(status, null, 2));

  if (args.has("--strict") && alertAnomalies.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
