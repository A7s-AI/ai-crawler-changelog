#!/usr/bin/env node
/**
 * Verify that every vendor quote recorded in data/bots.json and data/verified-notes.json
 * appears verbatim (after whitespace, entity, invisible char, and curly-quote normalization)
 * on its official source URL. Exits non-zero if any quote cannot be verified.
 */

import path from "node:path";
import { fileURLToPath } from "node:url";
import { readJsonIfExists } from "./lib/fs-utils.mjs";
import { fetchWithRetry } from "./lib/retry.mjs";
import { pageContainsQuote } from "./lib/quotes.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const USER_AGENT = "ai-crawler-changelog/1.0 (+https://github.com/A7s-AI/ai-crawler-changelog)";

function collectChecks(botsDoc, notesDoc) {
  const checks = [];
  for (const bot of botsDoc.bots ?? []) {
    if (bot.robots_quote && bot.robots_source_url) {
      checks.push({
        label: `${bot.name} (robots_quote)`,
        url: bot.robots_source_url,
        quote: bot.robots_quote,
      });
    }
    if (bot.wildcard_quote && bot.wildcard_source_url) {
      checks.push({
        label: `${bot.name} (wildcard_quote)`,
        url: bot.wildcard_source_url,
        quote: bot.wildcard_quote,
      });
    }
    if (bot.note_quote && bot.note_source_url) {
      checks.push({
        label: `${bot.name} (note_quote)`,
        url: bot.note_source_url,
        quote: bot.note_quote,
      });
    }
  }
  for (const note of notesDoc?.notes ?? []) {
    if (note.quote && note.source_url) {
      checks.push({
        label: `${note.id} (verified_note)`,
        url: note.source_url,
        quote: note.quote,
      });
    }
  }
  return checks;
}

async function main() {
  const botsDoc = readJsonIfExists(path.join(REPO_ROOT, "data", "bots.json"), { bots: [] });
  const notesDoc = readJsonIfExists(path.join(REPO_ROOT, "data", "verified-notes.json"), { notes: [] });
  const checks = collectChecks(botsDoc, notesDoc);

  const pageCache = new Map();
  const results = [];
  let failed = 0;

  for (const check of checks) {
    let page = pageCache.get(check.url);
    if (!page) {
      try {
        const res = await fetchWithRetry(check.url, {
          headers: {
            "user-agent": USER_AGENT,
            "accept": "text/html,application/xhtml+xml,*/*;q=0.5",
            "accept-language": "en-US,en;q=0.9",
          },
          timeoutMs: 15_000,
          retries: 2,
          baseDelayMs: 600,
        });
        page = { ok: res.ok, status: res.status, text: res.text, error: res.ok ? null : `HTTP ${res.status}` };
      } catch (err) {
        page = { ok: false, status: 0, text: "", error: err instanceof Error ? err.message : String(err) };
      }
      pageCache.set(check.url, page);
    }

    if (!page.ok) {
      failed += 1;
      results.push({ label: check.label, url: check.url, ok: false, reason: page.error, status: page.status });
      continue;
    }

    const found = pageContainsQuote(page.text, check.quote);
    if (!found) {
      failed += 1;
      results.push({
        label: check.label,
        url: check.url,
        ok: false,
        status: page.status,
        reason: "quote not found verbatim after normalization",
        quote: check.quote,
      });
    } else {
      results.push({ label: check.label, url: check.url, ok: true, status: page.status });
    }
  }

  console.log(
    JSON.stringify(
      {
        total_checks: checks.length,
        unique_urls: pageCache.size,
        passed: checks.length - failed,
        failed,
        results,
      },
      null,
      2
    )
  );
  if (failed > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
