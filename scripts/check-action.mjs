#!/usr/bin/env node
/**
 * Zero-dependency GitHub Action entrypoint: "AI Crawler Check".
 * Reads <origin>/robots.txt directly from the runner and reports which AI search,
 * assistant (user_fetch), and training crawlers are allowed or blocked.
 *
 * Security & privacy: Runs on your runner and sends nothing anywhere.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseRobotsTxt, evaluateBotAccess } from "./lib/robots.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const FALLBACK_BOTS = [
  { vendor: "OpenAI", name: "OAI-SearchBot", purpose: "search", user_agent: "OAI-SearchBot", respects_robots_txt: "yes" },
  { vendor: "OpenAI", name: "ChatGPT-User", purpose: "user_fetch", user_agent: "ChatGPT-User", respects_robots_txt: "may_ignore" },
  { vendor: "OpenAI", name: "GPTBot", purpose: "training", user_agent: "GPTBot", respects_robots_txt: "yes" },
  { vendor: "Anthropic", name: "Claude-SearchBot", purpose: "search", user_agent: "Claude-SearchBot", respects_robots_txt: "yes" },
  { vendor: "Anthropic", name: "Claude-User", purpose: "user_fetch", user_agent: "Claude-User", respects_robots_txt: "yes" },
  { vendor: "Anthropic", name: "ClaudeBot", purpose: "training", user_agent: "ClaudeBot", respects_robots_txt: "yes" },
  { vendor: "Perplexity", name: "PerplexityBot", purpose: "search", user_agent: "PerplexityBot", respects_robots_txt: "yes" },
  { vendor: "Perplexity", name: "Perplexity-User", purpose: "user_fetch", user_agent: "Perplexity-User", respects_robots_txt: "may_ignore" },
  { vendor: "Google", name: "Googlebot", purpose: "search", user_agent: "Googlebot", respects_robots_txt: "yes" },
  { vendor: "Google", name: "Google-Extended", purpose: "training", user_agent: "Google-Extended", respects_robots_txt: "yes" },
  { vendor: "Google", name: "AdsBot-Google", purpose: "ads", user_agent: "AdsBot-Google", respects_robots_txt: "yes", ignores_wildcard_robots: true },
];

const PURPOSE_LABEL = {
  search: "AI Search",
  user_fetch: "AI Assistant (User Fetch)",
  training: "AI Training",
  ads: "Ads",
  other: "Other",
};

function escapeMdCell(value) {
  return String(value ?? "")
    .replace(/\r?\n/g, " ")
    .replace(/\|/g, "\\|")
    .trim();
}

/**
 * Normalize target input URL to its origin + robots.txt URL and check path.
 * @param {string} rawUrl
 */
export function resolveRobotsUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) throw new Error("Input `url` is required.");
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const parsed = new URL(withScheme);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`Unsupported URL protocol: ${parsed.protocol}`);
  }
  const robotsUrl = `${parsed.origin}/robots.txt`;
  const checkPath = parsed.pathname && parsed.pathname !== "/" ? parsed.pathname : "/";
  return { origin: parsed.origin, robotsUrl, checkPath };
}

/**
 * Load crawler definitions from data/bots.json if present.
 */
export function loadCheckBots() {
  const botsPath = path.join(REPO_ROOT, "data", "bots.json");
  if (!fs.existsSync(botsPath)) return FALLBACK_BOTS;
  try {
    const data = JSON.parse(fs.readFileSync(botsPath, "utf8"));
    return Array.isArray(data.bots) && data.bots.length > 0 ? data.bots : FALLBACK_BOTS;
  } catch {
    return FALLBACK_BOTS;
  }
}

/**
 * Evaluate robots.txt status & body against bot definitions.
 * - HTTP 4xx -> treated as default allow (all crawlers may crawl), no error exit
 * - HTTP 5xx -> treated as default disallowed (all crawlers blocked), no error exit
 * - `may_ignore` crawler disallowed -> status reads "Disallowed, but the vendor says it may ignore robots.txt"
 */
export function evaluateRobotsReport({
  robotsUrl,
  checkPath,
  robotsStatus,
  robotsText,
  bots,
  failOnBlockedSearch,
}) {
  const is4xx = robotsStatus >= 400 && robotsStatus < 500;
  const is5xx = robotsStatus >= 500 && robotsStatus < 600;
  const groups = is4xx || is5xx ? [] : parseRobotsTxt(robotsText);

  const results = bots.map((bot) => {
    let evalRes;
    if (is4xx) {
      evalRes = {
        allowed: true,
        matchedBy: `HTTP ${robotsStatus}`,
        matchedRule: null,
        reason: `robots.txt returned HTTP ${robotsStatus} (default allow)`,
      };
    } else if (is5xx) {
      evalRes = {
        allowed: false,
        matchedBy: `HTTP ${robotsStatus}`,
        matchedRule: `HTTP ${robotsStatus} (unreachable robots.txt)`,
        reason: `robots.txt returned HTTP ${robotsStatus} (default disallow)`,
      };
    } else {
      evalRes = evaluateBotAccess(groups, bot.user_agent, checkPath, {
        ignoresWildcardRobots: Boolean(bot.ignores_wildcard_robots),
      });
    }

    let statusLabel;
    if (evalRes.allowed) {
      statusLabel = "Allowed";
    } else if (bot.respects_robots_txt === "may_ignore" && !is5xx) {
      statusLabel = "Disallowed, but the vendor says it may ignore robots.txt";
    } else {
      statusLabel = "Blocked";
    }

    return {
      ...bot,
      ...evalRes,
      statusLabel,
    };
  });

  const blockedSearch = results.filter((r) => r.purpose === "search" && !r.allowed);
  const shouldFail = Boolean(failOnBlockedSearch && blockedSearch.length > 0 && !is5xx);

  const statusNote = is4xx
    ? `\`${robotsStatus}\` (treated as allow-all per RFC 9309)`
    : is5xx
      ? `\`${robotsStatus}\` (treated as disallow-all while server error persists)`
      : `\`${robotsStatus}\``;

  const lines = [
    `## AI Crawler Check: \`${robotsUrl}\``,
    "",
    `- Path evaluated: \`${checkPath}\``,
    `- HTTP status: ${statusNote}`,
    `- Privacy: checked directly from this runner; nothing is sent anywhere.`,
    "",
    "| Category | Vendor | Bot | Status | Matched Rule |",
    "| --- | --- | --- | --- | --- |",
  ];
  for (const r of results) {
    const cat = escapeMdCell(PURPOSE_LABEL[r.purpose] ?? r.purpose);
    const rule = r.matchedRule
      ? `\`${escapeMdCell(r.matchedRule)}\` (\`${escapeMdCell(r.matchedBy)}\`)`
      : escapeMdCell(is4xx ? `Default allow (HTTP ${robotsStatus})` : "Default allow");
    lines.push(
      `| ${cat} | ${escapeMdCell(r.vendor)} | \`${escapeMdCell(r.name)}\` | ${escapeMdCell(r.statusLabel)} | ${rule} |`
    );
  }

  lines.push("");
  if (is5xx) {
    lines.push(`> robots.txt returned HTTP ${robotsStatus}; crawlers are conservatively shown as Blocked without failing the Action.`);
  } else if (blockedSearch.length > 0) {
    lines.push(
      `> Blocked AI search crawlers (${blockedSearch.length}): ${blockedSearch.map((b) => `\`${escapeMdCell(b.name)}\``).join(", ")}`
    );
  } else {
    lines.push(`> All checked AI search crawlers are allowed on \`${escapeMdCell(checkPath)}\`.`);
  }
  lines.push("");

  return {
    markdown: lines.join("\n"),
    results,
    blockedSearch,
    shouldFail,
  };
}

function parseArgs(argv) {
  let url = process.env.INPUT_URL ?? "";
  let failRaw = process.env.INPUT_FAIL_ON_BLOCKED_SEARCH ?? "false";
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--url" && argv[i + 1]) {
      url = argv[++i];
    } else if (argv[i] === "--fail-on-blocked-search") {
      if (argv[i + 1] && !argv[i + 1].startsWith("--")) {
        failRaw = argv[++i];
      } else {
        failRaw = "true";
      }
    }
  }
  const failOnBlockedSearch = ["true", "1", "yes"].includes(String(failRaw).trim().toLowerCase());
  return { url, failOnBlockedSearch };
}

async function main() {
  const { url, failOnBlockedSearch } = parseArgs(process.argv.slice(2));
  const { robotsUrl, checkPath } = resolveRobotsUrl(url);
  const res = await fetch(robotsUrl, {
    headers: { "user-agent": "ai-crawler-check/1.0 (+https://github.com/A7s-AI/ai-crawler-changelog)" },
    signal: AbortSignal.timeout(15_000),
  });
  const is4xx = res.status >= 400 && res.status < 500;
  const is5xx = res.status >= 500 && res.status < 600;
  const robotsText = is4xx || is5xx ? "" : await res.text();
  if (!res.ok && !is4xx && !is5xx) {
    throw new Error(`Failed to fetch ${robotsUrl}: HTTP ${res.status}`);
  }
  const bots = loadCheckBots();
  const report = evaluateRobotsReport({
    robotsUrl,
    checkPath,
    robotsStatus: res.status,
    robotsText,
    bots,
    failOnBlockedSearch,
  });

  process.stdout.write(`${report.markdown}\n`);
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (summaryPath) {
    fs.appendFileSync(summaryPath, `${report.markdown}\n`, "utf8");
  }
  if (report.shouldFail) {
    process.stderr.write(
      `AI Crawler Check failed: blocked AI search crawler(s): ${report.blockedSearch.map((b) => b.name).join(", ")}\n`
    );
    process.exitCode = 1;
  }
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  main().catch((err) => {
    process.stderr.write(`AI Crawler Check error: ${err instanceof Error ? err.message : String(err)}\n`);
    process.exitCode = 1;
  });
}
