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

test("shared __usage_ai-training signal table, Microsoft legacy timeline, feed.xml notes, and manual quotes render cleanly", () => {
  const sampleSignal = {
    last_verified: "2026-12-24",
    token: "__usage_ai-training",
    draft: {
      id: "draft-kelley-aipref-training-preference-signal-01",
      status: "Internet-Draft",
      first_published_date: "2026-10-30",
      published_date: "2026-11-16",
      expires_date: "2027-05-20",
      url: "https://www.ietf.org/archive/id/draft-kelley-aipref-training-preference-signal-01.txt",
      quotes: [{ label: "expiry", quote: "This Internet-Draft will expire on 20 May 2027.", source_url: "https://www.ietf.org/archive/id/draft-kelley-aipref-training-preference-signal-01.txt" }],
    },
    vendors: [
      {
        id: "anthropic",
        vendor: "Anthropic",
        vendor_zh: "Anthropic",
        recognizes_now_en: "Yes, rolling out",
        recognizes_now_zh: "已经开始，分批铺开",
        effective_date_en: "2026-10-30",
        effective_date_zh: "2026-10-30",
        precedence_short_en: "`ClaudeBot` rules",
        precedence_short_zh: "`ClaudeBot` 的规则",
        side_effects_en: "Not stated by vendor",
        side_effects_zh: "官方没提",
        details_en: "Rolling out globally.",
        details_zh: "全球分批铺开。",
        last_verified: "2026-12-24",
        quotes: [{ label: "start", quote: "As of October 30, 2026, Anthropic has begun recognizing a machine-readable signal.", source_url: "https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler" }],
      },
      {
        id: "microsoft-bing",
        vendor: "Microsoft",
        vendor_zh: "Microsoft",
        recognizes_now_en: "No",
        recognizes_now_zh: "还没有",
        effective_date_en: "2027-02-01",
        effective_date_zh: "2027-02-01",
        precedence_short_en: "Page-level `ai-training`",
        precedence_short_zh: "页面上的 `ai-training` 设置",
        side_effects_en: "Legacy `NoArchive`/`NoCache` retired",
        side_effects_zh: "旧的 `NoArchive`、`NoCache` 停用",
        details_en: "Supports DisallowExtended.",
        details_zh: "支持 DisallowExtended。",
        last_verified: "2026-12-24",
        quotes: [
          { label: "default", quote: "Both default to Allow when no applicable preference is published.", source_url: "https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/" },
          {
            anchor: "bing-faq-q20",
            label: "Bing Webmaster Tools FAQ Q20",
            quote: "For the corresponding training or grounding use covered by a new preference, Microsoft disregards NoArchive and NoCache and will go back to the original definitions of these terms in traditional search.",
            source_url: "https://www.bing.com/webmasters/help/new-ai-preferences-2t1cc16d",
            manual_browser_verified: true,
            verified_date: "2026-12-24",
          },
        ],
      },
    ],
    microsoft_legacy_timeline: [
      {
        id: "bing-legacy-2027-03-01",
        date: "2027-03-01",
        event_en: "Legacy tags stop applying to both training and grounding. Pages without a temporary preference recorded in Bing Webmaster Tools default to `Allow` for grounding until Microsoft recrawls them.",
        event_zh: "旧标签对训练和引用都失效。没在 Bing 站长工具登记临时设置的页面，在微软重新抓到页面上的新设置之前，引用按“允许”处理。",
        source_url: "https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/",
        faq_anchor: "bing-faq-q18",
        quote: "To maintain your chosen preferences, complete the steps above by March 1, 2027; after that date, NoArchive and NoCache will no longer be read as a preference for training or grounding.",
      },
    ],
  };

  const verifiedNotes = [
    {
      id: "anthropic-training-signal-2026-10-30",
      date: "2026-10-30",
      added_date: "2026-12-24",
      vendor: "Anthropic",
      title: "Anthropic began recognizing a machine-readable AI training preference signal",
      title_zh: "Anthropic 开始识别训练偏好信号",
      source_url: "https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler",
      quote: "As of October 30, 2026",
    },
    {
      id: "google-training-signal-2026-10-30",
      date: "2026-10-30",
      added_date: "2026-12-24",
      vendor: "Google",
      title: "Google announced plans to support a shared AI training control",
      title_zh: "Google 宣布计划支持共享 AI 训练控制信号",
      source_url: "https://developers.google.com/search/blog/2026/10/ai-training-control",
      quote: "Today, we're announcing our plans to support a shared AI training control in robots.txt.",
    },
    {
      id: "microsoft-bing-training-signal-2026-10-30",
      date: "2026-10-30",
      added_date: "2026-12-24",
      vendor: "Microsoft (Bing)",
      title: "Microsoft Bing announced shared AI Training and separate AI Grounding preferences",
      title_zh: "微软 Bing 宣布新偏好",
      source_url: "https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/",
      quote: "Starting February 1, 2027",
    },
    {
      id: "openai-training-signal-2026-10-30",
      date: "2026-10-30",
      added_date: "2026-12-24",
      vendor: "OpenAI",
      title: "OpenAI announced it will honor a shared AI training preference signal",
      title_zh: "OpenAI 宣布支持共享信号",
      source_url: "https://openai.com/index/helping-websites-express-ai-training-preferences/",
      quote: "We aim to implement the signal in the coming months",
    },
  ];
  const events = buildChangeEvents(sampleMeta, sampleHistory);

  const en = renderReadmeEn({ bots: [], feeds: [], events, verifiedNotes, openaiMeta: sampleOpenAiMeta, trainingSignal: sampleSignal });
  assert.match(en, /## Who Recognizes the Shared AI Training Signal \(`__usage_ai-training`\)/);
  assert.match(en, /draft-kelley-aipref-training-preference-signal-01/);
  assert.match(en, /First published 2026-10-30, updated to revision 01 on 2026-11-16 with unchanged rules; \*\*expires 2027-05-20\*\*/);
  assert.match(en, /Manually read on 2026-12-24; checked automatically every day thereafter with alerts when official wording changes/);
  assert.match(en, /https:\/\/raw\.githubusercontent\.com\/A7s-AI\/ai-crawler-changelog\/main\/feed\.xml/);
  assert.match(en, /\| Vendor \| Recognized Now\? \| Effective Date \| Precedence vs\. Vendor Token \| Side Effects \| Source Quotes \|/);
  assert.match(en, /\| \[Quotes\]\(\.\/QUOTES\.md#shared-signal-anthropic\) \|/);
  assert.match(en, /disregard any NoArchive and NoCache preferences/);
  assert.match(en, /For the corresponding training or grounding use covered by a new preference/);
  assert.match(en, /If you only set training and do not record a temporary preference in Bing Webmaster Tools, grounding defaults to `Allow` after 2027-03-01 at the latest\./);
  assert.match(en, /FAQ Q18/);

  const zh = renderReadmeZh({ bots: [], feeds: [], events, verifiedNotes, openaiMeta: sampleOpenAiMeta, trainingSignal: sampleSignal });
  assert.match(zh, /## 谁认这条共同规则（`__usage_ai-training`）/);
  assert.match(zh, /2026-10-30 发布第一版，2026-11-16 更新为第 01 版，规则没变，\*\*2027-05-20 到期\*\*/);
  assert.match(zh, /2026-12-24 人工读过；之后每天自动比对，官方页面一变就提醒/);
  assert.match(zh, /https:\/\/raw\.githubusercontent\.com\/A7s-AI\/ai-crawler-changelog\/main\/feed\.xml/);
  assert.match(zh, /\| 厂商 \| 现在认吗 \| 从哪天起 \| 同时写了自家名字，听谁的 \| 会顺带影响什么 \| 原文 \|/);
  assert.match(zh, /\| \[原文\]\(\.\/QUOTES\.md#shared-signal-anthropic\) \|/);
  assert.match(zh, /两页官方说法不同/);
  assert.match(zh, /最稳的做法是训练和引用一起写。只写训练、也没在站长工具登记临时设置的，引用最晚在 2027-03-01 之后会变成允许。/);
  assert.match(zh, /旧标签对训练和引用都失效。没在 Bing 站长工具登记临时设置的页面，在微软重新抓到页面上的新设置之前，引用按“允许”处理。/);
  assert.match(zh, /常见问题第 18 条/);

  const quotes = renderQuotesMd([], verifiedNotes, sampleSignal);
  assert.match(quotes, /except quotes marked `Manually verified` \(标了 `Manually verified` 的除外\)/);
  assert.match(quotes, /id="shared-signal-draft"/);
  assert.match(quotes, /id="shared-signal-anthropic"/);
  assert.match(quotes, /id="shared-signal-microsoft-bing"/);
  assert.match(quotes, /id="bing-faq-q20"/);
  assert.match(quotes, /Manually verified in browser on 2026-12-24; unreadable by automated fetch/);
  assert.match(quotes, /2026-12-24 在浏览器里人工核对，程序抓不到/);
  assert.match(quotes, /id="microsoft-legacy-timeline"/);

  const atomXml = renderAtomFeedXml(events, { generatedAt: "2026-12-23T00:00:00Z", verifiedNotes });
  assert.match(atomXml, /<link rel="self" type="application\/atom\+xml" href="https:\/\/raw\.githubusercontent\.com\/A7s-AI\/ai-crawler-changelog\/main\/feed\.xml"\/>/);
  assert.match(atomXml, /<feed xmlns="http:\/\/www\.w3\.org\/2005\/Atom">[\s\S]*?<updated>2026-12-24T00:00:00Z<\/updated>/);
  assert.match(atomXml, /<published>2026-10-30T00:00:00Z<\/published>\n    <updated>2026-12-24T00:00:00Z<\/updated>/);
  // Newly added 2026-12-24 documentation notes must appear at the top ahead of older 2026-10-20 IP events, keeping existing <id> unchanged.
  const firstEntryId = atomXml.match(/<entry>\s*<id>([^<]+)<\/id>/)?.[1];
  assert.equal(firstEntryId, "tag:ai-crawler-changelog,2026:note:anthropic-training-signal-2026-10-30");
  assert.match(atomXml, /tag:ai-crawler-changelog,2026:note:google-training-signal-2026-10-30/);
  assert.match(atomXml, /tag:ai-crawler-changelog,2026:note:microsoft-bing-training-signal-2026-10-30/);
  assert.match(atomXml, /tag:ai-crawler-changelog,2026:note:openai-training-signal-2026-10-30/);
  assert.equal(atomXml.match(/&(?!(?:amp|lt|gt|quot|apos);)/g), null);

  const changelog = renderChangelogMd(events, { generatedAt: "2026-12-24T00:00:00Z", verifiedNotes });
  assert.match(changelog, /## Verified Documentation Changes/);
  assert.match(changelog, /google-training-signal-2026-10-30/);

  const changesJson = buildChangesJson(events, {
    generatedAt: "2026-12-24T00:00:00Z",
    feedsCount: 1,
    botsCount: 0,
    verifiedNotes,
  });
  assert.equal(changesJson.documentation_notes.length, 4);
});
