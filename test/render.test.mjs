import test from "node:test";
import assert from "node:assert/strict";
import {
  buildChangeEvents,
  buildChangesJson,
  renderAtomFeedXml,
  renderChangelogMd,
  renderOpenAiCombinedSvg,
  renderQuotesMd,
  renderReadmeEn,
  renderReadmeZh,
} from "../scripts/lib/render.mjs";

const sampleMeta = {
  "openai-combined-ipv4": {
    label: "OpenAI Combined (IPv4)",
    vendor: "OpenAI",
    source_url: "https://github.com/lord-alfred/ipranges",
  },
};

const sampleHistory = {
  "openai-combined-ipv4": [
    {
      date: "2025-02-25",
      timestamp: "2025-02-25T20:17:09Z",
      date_source: "source_first_seen",
      event_type: "baseline",
      prefix_count: 35,
      ip_count: 2112,
      ipv6_count: "0",
      added: [],
      removed: [],
    },
    {
      date: "2026-06-16",
      timestamp: "2026-06-16T22:22:51Z",
      date_source: "source_first_seen",
      event_type: "update",
      prefix_count: 304,
      ip_count: 42016,
      ipv6_count: "0",
      added: ["9.129.0.0/17"],
      removed: [],
    },
    {
      date: "2026-10-20",
      timestamp: "2026-10-20T19:59:42Z",
      date_source: "source_first_seen",
      event_type: "update",
      prefix_count: 285,
      ip_count: 73760,
      ipv6_count: "0",
      added: ["9.129.0.0/16"],
      removed: ["9.129.0.0/17"],
    },
  ],
};

const sampleOpenAiMeta = {
  chart_start_date: "2025-02-25",
  major_jumps: [
    { date: "2026-06-16", ip_delta: 32768, ip_count: 42016, added: ["9.129.0.0/17"] },
    { date: "2026-10-20", ip_delta: 32768, ip_count: 73760, added: ["9.129.0.0/16"] },
  ],
};

test("renderOpenAiCombinedSvg emits valid borderless white-background SVG with jump annotations", () => {
  const svg = renderOpenAiCombinedSvg(sampleHistory["openai-combined-ipv4"], sampleOpenAiMeta);
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg, /fill="#ffffff"/);
  assert.match(svg, /2026-06-16/);
  assert.match(svg, /2026-10-20/);
  assert.match(svg, /9\.129\.0\.0\/16/);
  assert.match(svg, /lord-alfred\/ipranges/);
  assert.match(svg, /<\/svg>\s*$/);
});

test("renderAtomFeedXml emits escaped Atom 1.0 XML", () => {
  const events = buildChangeEvents(sampleMeta, sampleHistory);
  const xml = renderAtomFeedXml(events, { generatedAt: "2026-12-23T00:00:00Z" });
  assert.match(xml, /^<\?xml version="1\.0" encoding="utf-8"\?>/);
  assert.match(xml, /<feed xmlns="http:\/\/www\.w3\.org\/2005\/Atom">/);
  assert.match(xml, /<entry>/);
  assert.match(xml, /<\/feed>\s*$/);
  const badAmp = xml.match(/&(?!amp;|lt;|gt;|quot;|apos;)/g);
  assert.equal(badAmp, null);
});

test("README.md, README.zh-CN.md, QUOTES.md, and CHANGELOG.md match v2 layout requirements", () => {
  const events = buildChangeEvents(sampleMeta, sampleHistory);
  const md = renderChangelogMd(events, { generatedAt: "2026-12-23T00:00:00Z" });
  assert.match(md, /Source first seen/);

  const json = buildChangesJson(events, {
    generatedAt: "2026-12-23T00:00:00Z",
    feedsCount: 1,
    botsCount: 2,
  });
  assert.equal(json.total_events, 3);

  const bots = [
    {
      vendor: "Anthropic",
      name: "ClaudeBot",
      purpose: "training",
      user_agent: "ClaudeBot",
      docs_url: "https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler",
      ip_list_url: "https://claude.com/crawling/bots.json",
      respects_robots_txt: "yes",
      robots_quote: "Anthropic’s Bots respect “do not crawl” signals by honoring industry standard directives in robots.txt.",
      robots_source_url: "https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler",
    },
    {
      vendor: "ByteDance",
      name: "Bytespider",
      purpose: "training",
      user_agent: "Bytespider",
      docs_url: null,
      ip_list_url: null,
      respects_robots_txt: "not_stated",
      robots_quote: null,
      robots_source_url: null,
    },
    {
      vendor: "Google",
      name: "AdsBot-Google",
      purpose: "ads",
      user_agent: "AdsBot-Google",
      docs_url: "https://developers.google.com/crawling/docs/crawlers-fetchers/google-special-case-crawlers?hl=en",
      ip_list_url: "https://developers.google.com/static/crawling/ipranges/special-crawlers.json",
      respects_robots_txt: "yes",
      ignores_wildcard_robots: true,
      robots_quote: "For example, AdsBot ignores the global robots.txt user agent (*) with the ad publisher's permission.",
      robots_source_url: "https://developers.google.com/crawling/docs/crawlers-fetchers/google-special-case-crawlers?hl=en",
    },
  ];
  const verifiedNotes = [
    {
      id: "anthropic-training-signal-2026-10-30",
      date: "2026-10-30",
      vendor: "Anthropic",
      title: "Recognized training signal",
      title_zh: "开始识别训练偏好信号",
      source_url: "https://support.claude.com/en/articles/8896518",
      quote: "As of October 30, 2026",
    },
  ];
  const feeds = [
    {
      id: "openai-chatgpt-user",
      vendor: "OpenAI",
      snapshot: { prefix_count: 364, ip_count: 71344, ipv6_prefix_count: 0, creation_time: "2026-12-11T00:04:35.257489", prefixes: ["9.129.0.0/16"] },
      last_observed_change: "",
    },
  ];

  const quotes = renderQuotesMd(bots, verifiedNotes);
  assert.match(quotes, /No official documentation found \/ 没有找到官方说明/);
  assert.match(quotes, /Anthropic’s Bots respect/);
  assert.match(quotes, /\*\*Respects `robots\.txt`\*\*: Yes, except `\*`/);

  const en = renderReadmeEn({ bots, feeds, events, verifiedNotes, openaiMeta: sampleOpenAiMeta });
  assert.match(en, /What changed in AI crawlers, checked every day against each vendor's own pages\./);
  assert.match(en, /OpenAI added 32,768 IPv4 addresses twice in 2026\*\*, on June 16 \(9\.129\.0\.0\/17\) and October 20 \(widened to 9\.129\.0\.0\/16\)\./);
  assert.match(en, /\[Yes, except `\*`\]\(\.\/QUOTES\.md#adsbot-google\)/);
  assert.match(en, /assets\/openai-combined-ipv4\.svg/);
  assert.match(en, /lord-alfred\/ipranges/);
  assert.match(en, /A7s-AI\/ai-crawler-changelog@v1/);
  assert.match(en, /\| Vendor \| Name \| Purpose \| `robots\.txt` \| IP List \|/);
  assert.match(en, /Official List Date \(`creationTime`\)/);
  assert.doesNotMatch(en, /reverse DNS/i);
  assert.match(en, /Maintained by \[A7s\]\(https:\/\/a7s\.ai\)/);

  const zh = renderReadmeZh({ bots, feeds, events, verifiedNotes, openaiMeta: sampleOpenAiMeta });
  assert.match(zh, /OpenAI 在 2026 年两次各新增 32,768 个 IPv4 地址\*\*：分别是 6 月 16 日（9\.129\.0\.0\/17）和 10 月 20 日（扩至 9\.129\.0\.0\/16）。/);
  assert.match(zh, /\[遵守（`\*` 除外）\]\(\.\/QUOTES\.md#adsbot-google\)/);
  assert.match(zh, /assets\/openai-combined-ipv4\.svg/);
  assert.match(zh, /lord-alfred\/ipranges/);
  assert.match(zh, /A7s-AI\/ai-crawler-changelog@v1/);
  assert.doesNotMatch(zh, /反向 DNS/);
  assert.match(zh, /由 \[A7s\]\(https:\/\/a7s\.ai\) 维护/);
});
