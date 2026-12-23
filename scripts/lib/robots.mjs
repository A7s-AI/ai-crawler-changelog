/**
 * robots.txt parser and evaluator using exact case-insensitive User-agent matching.
 * - Multiple User-agent lines share one rule group
 * - Exact case-insensitive match preferred over `*` (NO prefix matching)
 * - Crawlers with `ignoresWildcardRobots: true` ignore `User-agent: *` rules when no exact rule matches
 * - Longest matching path rule wins; `Allow` wins ties of equal length over `Disallow`
 * - Supports `*` wildcards and trailing `$` anchor
 */

/**
 * Parse robots.txt text into normalized rule groups.
 * @param {string} content
 * @returns {Array<{ userAgents: string[], rules: Array<{ type: "allow" | "disallow", pattern: string }> }>}
 */
export function parseRobotsTxt(content) {
  const groups = [];
  let currentAgents = [];
  let currentRules = [];
  let sawRuleInGroup = false;

  const flush = () => {
    if (currentAgents.length > 0) {
      groups.push({ userAgents: currentAgents, rules: currentRules });
    }
    currentAgents = [];
    currentRules = [];
    sawRuleInGroup = false;
  };

  const lines = (content || "").split(/\r?\n/);
  for (const rawLine of lines) {
    const clean = rawLine.replace(/^\uFEFF/, "").split("#")[0].trim();
    if (!clean) continue;
    const colonIdx = clean.indexOf(":");
    if (colonIdx === -1) continue;
    const field = clean.slice(0, colonIdx).trim().toLowerCase();
    const value = clean.slice(colonIdx + 1).trim();

    if (field === "user-agent") {
      if (sawRuleInGroup) flush();
      if (value) currentAgents.push(value.toLowerCase());
    } else if (field === "allow" || field === "disallow") {
      if (currentAgents.length === 0) continue;
      sawRuleInGroup = true;
      if (value === "") continue;
      currentRules.push({ type: field, pattern: value });
    }
  }
  flush();
  return groups;
}

/**
 * Match a robots.txt path pattern (supports `*` and trailing `$`).
 * @param {string} pattern
 * @param {string} targetPath
 * @returns {boolean}
 */
function patternMatches(pattern, targetPath) {
  let anchoredEnd = false;
  let pat = pattern;
  if (pat.endsWith("$")) {
    anchoredEnd = true;
    pat = pat.slice(0, -1);
  }
  const escaped = pat
    .split("*")
    .map((segment) => segment.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  const re = new RegExp(`^${escaped}${anchoredEnd ? "$" : ""}`);
  return re.test(targetPath);
}

/**
 * Evaluate whether a bot token is allowed to crawl `targetPath`.
 * Uses exact case-insensitive User-agent matching (never prefix matching).
 * @param {Array<{ userAgents: string[], rules: Array<{ type: "allow" | "disallow", pattern: string }> }>} groups
 * @param {string} botToken
 * @param {string} [targetPath]
 * @param {{ ignoresWildcardRobots?: boolean }} [options]
 * @returns {{ allowed: boolean, matchedBy: string, matchedRule: string | null, reason: string }}
 */
export function evaluateBotAccess(groups, botToken, targetPath = "/", options = {}) {
  const token = String(botToken || "").toLowerCase();
  const ignoresWildcard = Boolean(options.ignoresWildcardRobots);

  // Merge all groups matching the exact bot token first.
  const exactGroups = groups.filter((g) => g.userAgents.includes(token));
  let matchedGroups = exactGroups;
  let matchedBy = token;

  if (matchedGroups.length === 0) {
    if (ignoresWildcard) {
      return {
        allowed: true,
        matchedBy: "none",
        matchedRule: null,
        reason: `ignores global User-agent: * and has no explicit rule for ${botToken}`,
      };
    }
    matchedGroups = groups.filter((g) => g.userAgents.includes("*"));
    matchedBy = "*";
  }

  if (matchedGroups.length === 0) {
    return {
      allowed: true,
      matchedBy: "none",
      matchedRule: null,
      reason: "no matching User-agent group (default allow)",
    };
  }

  let winningRule = null;
  let winningLen = -1;
  for (const group of matchedGroups) {
    for (const rule of group.rules) {
      if (patternMatches(rule.pattern, targetPath)) {
        const effectiveLen = rule.pattern.length;
        if (
          effectiveLen > winningLen ||
          (effectiveLen === winningLen && rule.type === "allow" && winningRule?.type === "disallow")
        ) {
          winningLen = effectiveLen;
          winningRule = rule;
        }
      }
    }
  }

  if (!winningRule) {
    return {
      allowed: true,
      matchedBy,
      matchedRule: null,
      reason: `matched User-agent: ${matchedBy}, no blocking rule for ${targetPath}`,
    };
  }

  const ruleText = `${winningRule.type === "allow" ? "Allow" : "Disallow"}: ${winningRule.pattern}`;
  return {
    allowed: winningRule.type === "allow",
    matchedBy,
    matchedRule: ruleText,
    reason: `User-agent: ${matchedBy} -> ${ruleText}`,
  };
}
