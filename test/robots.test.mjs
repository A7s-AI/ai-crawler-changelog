import test from "node:test";
import assert from "node:assert/strict";
import { parseRobotsTxt, evaluateBotAccess } from "../scripts/lib/robots.mjs";
import { evaluateRobotsReport, resolveRobotsUrl } from "../scripts/check-action.mjs";

test("exact UA match: blocking Applebot does NOT block Applebot-Extended", () => {
  const groups = parseRobotsTxt("User-agent: Applebot\nDisallow: /\n");
  assert.equal(evaluateBotAccess(groups, "Applebot", "/").allowed, false);
  assert.equal(evaluateBotAccess(groups, "Applebot-Extended", "/").allowed, true);
});

test("exact UA match: blocking Claude does NOT block ClaudeBot", () => {
  const groups = parseRobotsTxt("User-agent: Claude\nDisallow: /\n");
  assert.equal(evaluateBotAccess(groups, "ClaudeBot", "/").allowed, true);
});

test("exact UA match: blocking Perplexity does NOT block PerplexityBot", () => {
  const groups = parseRobotsTxt("User-agent: Perplexity\nDisallow: /\n");
  assert.equal(evaluateBotAccess(groups, "PerplexityBot", "/").allowed, true);
});

test("ignoresWildcardRobots: blocking * does NOT block AdsBot-Google, but blocks GPTBot", () => {
  const groups = parseRobotsTxt("User-agent: *\nDisallow: /\n");
  assert.equal(
    evaluateBotAccess(groups, "AdsBot-Google", "/", { ignoresWildcardRobots: true }).allowed,
    true
  );
  assert.equal(evaluateBotAccess(groups, "GPTBot", "/").allowed, false);
});

test("explicit rule for AdsBot-Google still blocks AdsBot-Google", () => {
  const groups = parseRobotsTxt("User-agent: AdsBot-Google\nDisallow: /\n");
  assert.equal(
    evaluateBotAccess(groups, "AdsBot-Google", "/", { ignoresWildcardRobots: true }).allowed,
    false
  );
});

test("case-insensitive exact UA match: claudebot blocks ClaudeBot", () => {
  const groups = parseRobotsTxt("User-agent: claudebot\nDisallow: /\n");
  assert.equal(evaluateBotAccess(groups, "ClaudeBot", "/").allowed, false);
  assert.equal(evaluateBotAccess(groups, "Claude-SearchBot", "/").allowed, true);
});

test("multiple User-agents, longest match, and Allow winning tie over Disallow", () => {
  const groups = parseRobotsTxt(`
    User-agent: GPTBot
    User-agent: CCBot
    Disallow: /

    User-agent: Bingbot
    Disallow: /blog
    Allow: /blog

    User-agent: OAI-SearchBot
    Disallow: /
    Allow: /public/
  `);
  assert.equal(evaluateBotAccess(groups, "GPTBot", "/").allowed, false);
  assert.equal(evaluateBotAccess(groups, "CCBot", "/").allowed, false);
  assert.equal(evaluateBotAccess(groups, "Bingbot", "/blog/post").allowed, true);
  assert.equal(evaluateBotAccess(groups, "OAI-SearchBot", "/public/a").allowed, true);
  assert.equal(evaluateBotAccess(groups, "OAI-SearchBot", "/private").allowed, false);
});

test("wildcard * and end anchor $ work on path rules", () => {
  const groups = parseRobotsTxt("User-agent: *\nDisallow: /*.pdf$\n");
  assert.equal(evaluateBotAccess(groups, "Googlebot", "/doc/report.pdf").allowed, false);
  assert.equal(evaluateBotAccess(groups, "Googlebot", "/doc/report.pdf?v=1").allowed, true);
});

test("may_ignore crawler shows special status wording when disallowed", () => {
  const bots = [
    {
      vendor: "OpenAI",
      name: "ChatGPT-User",
      purpose: "user_fetch",
      user_agent: "ChatGPT-User",
      respects_robots_txt: "may_ignore",
    },
    {
      vendor: "OpenAI",
      name: "OAI-SearchBot",
      purpose: "search",
      user_agent: "OAI-SearchBot",
      respects_robots_txt: "yes",
    },
  ];
  const report = evaluateRobotsReport({
    robotsUrl: "https://example.com/robots.txt",
    checkPath: "/",
    robotsStatus: 200,
    robotsText: "User-agent: ChatGPT-User\nDisallow: /\n",
    bots,
    failOnBlockedSearch: true,
  });
  assert.match(report.markdown, /Disallowed, but the vendor says it may ignore robots\.txt/);
  assert.equal(report.shouldFail, false);
});

test("HTTP 4xx treats all crawlers as allowed without failing; HTTP 5xx treats all as blocked without failing", () => {
  const bots = [
    {
      vendor: "OpenAI",
      name: "OAI-SearchBot",
      purpose: "search",
      user_agent: "OAI-SearchBot",
      respects_robots_txt: "yes",
    },
  ];
  const r404 = evaluateRobotsReport({
    robotsUrl: "https://example.com/robots.txt",
    checkPath: "/",
    robotsStatus: 404,
    robotsText: "",
    bots,
    failOnBlockedSearch: true,
  });
  assert.equal(r404.results[0].allowed, true);
  assert.equal(r404.shouldFail, false);
  assert.match(r404.markdown, /404/);

  const r503 = evaluateRobotsReport({
    robotsUrl: "https://example.com/robots.txt",
    checkPath: "/",
    robotsStatus: 503,
    robotsText: "",
    bots,
    failOnBlockedSearch: true,
  });
  assert.equal(r503.results[0].allowed, false);
  assert.equal(r503.shouldFail, false);
  assert.match(r503.markdown, /503/);
  assert.match(r503.markdown, /Blocked/);
});

test("Markdown table escapes pipes and collapses newlines", () => {
  const bots = [
    {
      vendor: "Vendor|One",
      name: "Bot\nName",
      purpose: "search",
      user_agent: "BotName",
      respects_robots_txt: "yes",
    },
  ];
  const report = evaluateRobotsReport({
    robotsUrl: "https://example.com/robots.txt",
    checkPath: "/",
    robotsStatus: 200,
    robotsText: "",
    bots,
    failOnBlockedSearch: false,
  });
  assert.match(report.markdown, /Vendor\\\|One/);
  assert.match(report.markdown, /`Bot Name`/);
});

test("fail_on_blocked_search returns non-zero only when a search crawler is blocked", () => {
  const bots = [
    { vendor: "OpenAI", name: "GPTBot", purpose: "training", user_agent: "GPTBot", respects_robots_txt: "yes" },
    { vendor: "OpenAI", name: "OAI-SearchBot", purpose: "search", user_agent: "OAI-SearchBot", respects_robots_txt: "yes" },
  ];
  const trainingOnly = evaluateRobotsReport({
    robotsUrl: "https://example.com/robots.txt",
    checkPath: "/",
    robotsStatus: 200,
    robotsText: "User-agent: GPTBot\nDisallow: /\n",
    bots,
    failOnBlockedSearch: true,
  });
  assert.equal(trainingOnly.shouldFail, false);

  const searchBlocked = evaluateRobotsReport({
    robotsUrl: "https://example.com/robots.txt",
    checkPath: "/",
    robotsStatus: 200,
    robotsText: "User-agent: OAI-SearchBot\nDisallow: /\n",
    bots,
    failOnBlockedSearch: true,
  });
  assert.equal(searchBlocked.shouldFail, true);
});

test("resolveRobotsUrl normalizes scheme and origin cleanly", () => {
  const res = resolveRobotsUrl("example.com/docs/intro");
  assert.equal(res.robotsUrl, "https://example.com/robots.txt");
  assert.equal(res.checkPath, "/docs/intro");
});
