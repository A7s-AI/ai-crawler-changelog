# AI Crawler Changelog

每天核对各家官方页面，记录 AI 爬虫到底改了什么。

[English](./README.md) · [QUOTES](./QUOTES.md) · [CHANGELOG](./CHANGELOG.md) · [changes.json](./changes.json) · [feed.xml](https://raw.githubusercontent.com/A7s-AI/ai-crawler-changelog/main/feed.xml)

## 三条值得知道的事实

1. **Google、Microsoft、OpenAI、Anthropic 四家都宣布支持 `robots.txt` 里同一行写法（`User-agent: __usage_ai-training`）**，但开始时间、冲突优先级与附带影响各不相同（详见下方对照表）。
2. **OpenAI 在 2026 年两次各新增 32,768 个 IPv4 地址**：分别是 6 月 16 日（9.129.0.0/17）和 10 月 20 日（扩至 9.129.0.0/16）。这段地址就在 ChatGPT-User 名单里，也就是 ChatGPT 替用户打开网页时用的那份。
3. **`Google-Agent` 拥有 70,016 个 IPv4 地址，而 Google 常规爬虫只有 5,088 个。** 数据直接核验自 [user-triggered-agents.json](https://developers.google.com/static/crawling/ipranges/user-triggered-agents.json) 与 [common-crawlers.json](https://developers.google.com/static/crawling/ipranges/common-crawlers.json)。

## 谁认这条共同规则（`__usage_ai-training`）

2026-10-30，Anthropic、Microsoft、Google、OpenAI 四家同时宣布支持在 `robots.txt` 中使用共享 AI 训练偏好标记 `__usage_ai-training`：

```txt
User-agent: __usage_ai-training
Disallow: /
```

- **`User-agent: *` 不算表态**：按草案要求，通配符组 `*` 不得被解释为匹配该标记，必须单独写 `User-agent: __usage_ai-training` 这组（[草案原文](./QUOTES.md#shared-signal-draft)）。
- **它只管用途，不管抓取**：这是内容用途偏好信号，而非爬虫抓取指令，靠各家自觉遵守；要限制抓取仍需在 `robots.txt` 里按具体爬虫名写规则。
- **目前仍是一份草案，不是正式标准**：对应 IETF AIPREF 工作组互联网草案 [`draft-kelley-aipref-training-preference-signal-01`](https://www.ietf.org/archive/id/draft-kelley-aipref-training-preference-signal-01.txt)（2026-10-30 发布第一版，2026-11-16 更新为第 01 版，规则没变，**2027-05-20 到期**），随时可能修改或替换。

2026-12-24 人工读过；之后每天自动比对，官方页面一变就提醒

| 厂商 | 现在认吗 | 从哪天起 | 同时写了自家名字，听谁的 | 会顺带影响什么 | 原文 |
| --- | --- | --- | --- | --- | --- |
| Anthropic | 已经开始，分批铺开 | 2026-10-30 | `ClaudeBot` 的规则 | 官方没提 | [原文](./QUOTES.md#shared-signal-anthropic) |
| Microsoft | 还没有 | 2027-02-01 | 页面上的 `ai-training` 设置 | 旧的 `NoArchive`、`NoCache` 停用 | [原文](./QUOTES.md#shared-signal-microsoft-bing) |
| Google | 还没有 | 2027 年初 | `Google-Extended` 的规则 | Gemini 应用也不再拿你的内容当依据，搜索不受影响 | [原文](./QUOTES.md#shared-signal-google) |
| OpenAI | 还没有 | 未来几个月 | 官方没说明 | 官方没提 | [原文](./QUOTES.md#shared-signal-openai) |

### 各家细则

- **Anthropic**：2026-10-30 起开始识别并全球分批铺开；`robots.txt` 中点名 `ClaudeBot` 的路径以它为准，即使与通用信号相反；未提及 `ClaudeBot` 时按通用信号生效。（[原文](./QUOTES.md#shared-signal-anthropic)）
- **Microsoft**：2027-02-01 起随抓取生效；训练与引用（Grounding）是两个独立设置且均默认 `Allow`，页面级 `ai-training` 覆盖 `robots.txt`。引用无 `robots.txt` 写法，须用页面 `<meta name="Bingbot" content="ai-grounding:disallow">` 或响应头 `X-Robots-Tag: Bingbot: ai-grounding:disallow`。此外还提供 `DisallowExtended`（`ai-grounding:disallowextended`）：只允许微软自己的产品（AI Mode、AI Overview、Copilot、Microsoft 365）引用，不给用微软接口的第三方（如 Web IQ 与 Foundry 中的 grounding API）。（[原文](./QUOTES.md#shared-signal-microsoft-bing)）
- **Google**：博客写 `in 2027`，`Google-Extended` 文档写 `in early 2027`。未单独写 `Google-Extended` 时，Google 打算把 `__usage_ai-training` 视作禁止 `Google-Extended`（停用模型训练与 Gemini 应用引用，其他网站提到你仍可能出现）；按目前官方说明无“只拒训练、保留 Gemini 引用”写法；Google 搜索收录和排名不受影响，AI Overviews 与 AI Mode 另在 Search Console 中设置。（[原文](./QUOTES.md#shared-signal-google)）
- **OpenAI**：计划在未来几个月（`in the coming months`）实现，未定具体日期；公告仅称既有 `robots.txt` 控制继续有效，未说明与 `GPTBot` 规则冲突时听谁的。（[原文](./QUOTES.md#shared-signal-openai)）

> **微软 Bing 迁移提醒（两页官方说法不一致）**：
> - 公告（[Bing 博客](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/)，自动核对）说的是整站旧标签都不再看：*"If we detect new AI Training or AI Grounding preferences on a site, we will disregard any NoArchive and NoCache preferences that may remain on that site."*（[原文](./QUOTES.md#shared-signal-microsoft-bing)）
> - 常见问题第 20 条（[Bing FAQ](https://www.bing.com/webmasters/help/new-ai-preferences-2t1cc16d)，2026-12-24 浏览器人工核对）说的是只对新设置管到的那一项不再看：*"For the corresponding training or grounding use covered by a new preference, Microsoft disregards NoArchive and NoCache and will go back to the original definitions of these terms in traditional search."*（[原文](./QUOTES.md#bing-faq-q20)）
> - **结论**：两页官方说法不同。**最稳的做法是训练和引用一起写。只写训练、也没在站长工具登记临时设置的，引用最晚在 2027-03-01 之后会变成允许。**

### 微软旧标签（`NoArchive` / `NoCache`）停用时间线

| 日期 | 节点说明 | 来源与原文 |
| --- | --- | --- |
| 2026-10-30 | 微软发布新偏好公告，宣布支持共享 AI Training 偏好并推出独立页面级 AI Grounding 偏好，逐步替代 `NoArchive`/`NoCache`。 | [官方博客](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) · [引文](./QUOTES.md#bing-legacy-2026-10-30) |
| 2026-12-15 | Bing Webmaster Tools 向当日已使用 `NoArchive`/`NoCache` 的站点开放临时 Grounding 过渡设置。 | [官方博客](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) · [引文](./QUOTES.md#bing-legacy-2026-12-15) |
| 2027-02-01 | 微软开始随抓取按新的 AI Training 与 AI Grounding 偏好生效。 | [官方博客](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) · [引文](./QUOTES.md#bing-legacy-2027-02-01) |
| 2027-03-01 | 旧标签对训练和引用都失效。没在 Bing 站长工具登记临时设置的页面，在微软重新抓到页面上的新设置之前，引用按“允许”处理。 | [官方博客](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) · [引文](./QUOTES.md#bing-legacy-2027-03-01) · [常见问题第 18 条](./QUOTES.md#bing-faq-q18) |
| 2027-09-30 | 临时 Bing Webmaster Tools Grounding 设置最晚到期日（或页面被重抓并读到新 AI Grounding 偏好时提前结束，以较早者为准）。 | [官方博客](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) · [引文](./QUOTES.md#bing-legacy-2027-09-30) |

## OpenAI 三个爬虫合计 IPv4 地址数（2025-02-25 起）

![OpenAI 三个爬虫合计 IPv4 地址数](assets/openai-combined-ipv4.svg)

曲线为 `gptbot.json`、`searchbot.json`、`chatgpt-user.json` 三份名单的 **IPv4 合计**（不是 `ChatGPT-User` 单独数据）。日期取自 [lord-alfred/ipranges](https://github.com/lord-alfred/ipranges)（`CC0-1.0`，`source_first_seen`）。因 2025 年前来源可能只跟踪了部分名单，统一从 `2025-02-25` 起画。

## 最近的变化

- **2026-12-11** (来源仓库首次记录) · OpenAI Combined (IPv4)：75,840 个 IPv4（-32，前缀 +0 / -2）
- **2026-12-04** (来源仓库首次记录) · OpenAI Combined (IPv4)：75,872 个 IPv4（-16，前缀 +0 / -1）
- **2026-11-25** (来源仓库首次记录) · OpenAI Combined (IPv4)：75,888 个 IPv4（+2,064，前缀 +129 / -0）
- **2026-11-25** (来源仓库首次记录) · OpenAI Combined (IPv4)：73,824 个 IPv4（+16，前缀 +1 / -0）
- **2026-11-06** (来源仓库首次记录) · OpenAI Combined (IPv4)：73,808 个 IPv4（+32，前缀 +2 / -0）
- **2026-10-30** · Anthropic：Anthropic 自 2026-10-30 起开始识别机器可读的 AI 训练偏好信号（[来源](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) · [引文](./QUOTES.md#anthropic-training-signal-2026-10-30)）
- **2026-10-30** · Google：Google 宣布计划支持 robots.txt 共享 AI 训练控制信号（目标 2027 年）（[来源](https://developers.google.com/search/blog/2026/10/ai-training-control) · [引文](./QUOTES.md#google-training-signal-2026-10-30)）
- **2026-10-30** · Microsoft (Bing)：微软 Bing 宣布支持共享 AI 训练偏好并推出独立 AI 引用（Grounding）偏好（2027-02-01 起生效）（[来源](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) · [引文](./QUOTES.md#microsoft-bing-training-signal-2026-10-30)）
- **2026-10-30** · OpenAI：OpenAI 宣布将在未来几个月内支持 robots.txt 共享 AI 训练偏好信号（[来源](https://openai.com/index/helping-websites-express-ai-training-preferences/) · [引文](./QUOTES.md#openai-training-signal-2026-10-30)）
- **2026-10-27** (来源仓库首次记录) · OpenAI Combined (IPv4)：73,776 个 IPv4（+16，前缀 +1 / -0）
- **2026-10-20** (来源仓库首次记录) · OpenAI Combined (IPv4)：73,760 个 IPv4（+32,768，前缀 +1 / -1）
- **2026-10-07** (来源仓库首次记录) · OpenAI Combined (IPv4)：40,992 个 IPv4（-16，前缀 +0 / -1）

## 爬虫总表

点击 `守不守 robots.txt` 列即可跳转到 [QUOTES.md](./QUOTES.md) 查看官方完整引文、通配符 `*` 例外说明与来源链接。

| 厂商 | 名称 | 用途 | 守不守 `robots.txt` | IP 名单 |
| --- | --- | --- | --- | --- |
| OpenAI | `GPTBot` | training | [遵守](./QUOTES.md#gptbot) | [JSON](https://openai.com/gptbot.json) |
| OpenAI | `OAI-SearchBot` | search | [遵守](./QUOTES.md#oai-searchbot) | [JSON](https://openai.com/searchbot.json) |
| OpenAI | `ChatGPT-User` | user_fetch | [可能忽略](./QUOTES.md#chatgpt-user) | [JSON](https://openai.com/chatgpt-user.json) |
| OpenAI | `OAI-AdsBot` | ads | [未说明](./QUOTES.md#oai-adsbot) | — |
| Anthropic | `ClaudeBot` | training | [遵守](./QUOTES.md#claudebot) | [JSON](https://claude.com/crawling/bots.json) |
| Anthropic | `Claude-SearchBot` | search | [遵守](./QUOTES.md#claude-searchbot) | [JSON](https://claude.com/crawling/bots.json) |
| Anthropic | `Claude-User` | user_fetch | [遵守](./QUOTES.md#claude-user) | [JSON](https://claude.com/crawling/bots.json) |
| Perplexity | `PerplexityBot` | search | [遵守](./QUOTES.md#perplexitybot) | [JSON](https://www.perplexity.com/perplexitybot.json) |
| Perplexity | `Perplexity-User` | user_fetch | [可能忽略](./QUOTES.md#perplexity-user) | [JSON](https://www.perplexity.com/perplexity-user.json) |
| Google | `Googlebot` | search | [遵守](./QUOTES.md#googlebot) | [JSON](https://developers.google.com/static/crawling/ipranges/common-crawlers.json) |
| Google | `Google-Extended` | training | [遵守](./QUOTES.md#google-extended) | — |
| Google | `GoogleOther` | other | [遵守](./QUOTES.md#googleother) | [JSON](https://developers.google.com/static/crawling/ipranges/common-crawlers.json) |
| Google | `Google-CloudVertexBot` | user_fetch | [遵守](./QUOTES.md#google-cloudvertexbot) | [JSON](https://developers.google.com/static/crawling/ipranges/common-crawlers.json) |
| Google | `AdsBot-Google` | ads | [遵守（`*` 除外）](./QUOTES.md#adsbot-google) | [JSON](https://developers.google.com/static/crawling/ipranges/special-crawlers.json) |
| Google | `Google-Agent` | user_fetch | [可能忽略](./QUOTES.md#google-agent) | [JSON](https://developers.google.com/static/crawling/ipranges/user-triggered-agents.json) |
| Google | `Google-GeminiNotebook` | user_fetch | [可能忽略](./QUOTES.md#google-gemininotebook) | [JSON](https://developers.google.com/static/crawling/ipranges/user-triggered-fetchers.json) |
| Microsoft | `Bingbot` | search | [遵守](./QUOTES.md#bingbot) | [JSON](https://www.bing.com/toolbox/bingbot.json) |
| Apple | `Applebot` | search | [遵守](./QUOTES.md#applebot) | [JSON](https://search.developer.apple.com/applebot.json) |
| Apple | `Applebot-Extended` | training | [遵守](./QUOTES.md#applebot-extended) | — |
| DuckDuckGo | `DuckAssistBot` | search | [遵守](./QUOTES.md#duckassistbot) | [JSON](https://duckduckgo.com/duckassistbot.json) |
| DuckDuckGo | `DuckDuckBot` | search | [遵守](./QUOTES.md#duckduckbot) | [JSON](https://duckduckgo.com/duckduckbot.json) |
| Meta | `Meta-ExternalAgent` | training | [遵守](./QUOTES.md#meta-externalagent) | — |
| Meta | `Meta-ExternalFetcher` | user_fetch | [可能忽略](./QUOTES.md#meta-externalfetcher) | — |
| Meta | `Meta-WebIndexer` | search | [遵守](./QUOTES.md#meta-webindexer) | — |
| Meta | `Meta-ExternalAds` | ads | [未说明](./QUOTES.md#meta-externalads) | — |
| Common Crawl | `CCBot` | training | [遵守](./QUOTES.md#ccbot) | [JSON](https://index.commoncrawl.org/ccbot.json) |
| Mistral | `MistralAI-User` | user_fetch | [遵守](./QUOTES.md#mistralai-user) | [JSON](https://mistral.ai/mistralai-user-ips.json) |
| Mistral | `MistralAI-Index` | search | [未说明](./QUOTES.md#mistralai-index) | [JSON](https://mistral.ai/mistralai-index-ips.json) |
| Mistral | `MistralAI-Training` | training | [遵守](./QUOTES.md#mistralai-training) | — |
| Amazon | `Amazonbot` | training | [遵守](./QUOTES.md#amazonbot) | — |
| Amazon | `Amzn-SearchBot` | search | [遵守](./QUOTES.md#amzn-searchbot) | — |
| Amazon | `Amzn-User` | user_fetch | [可能忽略](./QUOTES.md#amzn-user) | — |
| You.com | `YouBot` | search | [遵守](./QUOTES.md#youbot) | — |
| ByteDance | `Bytespider` | training | [未说明](./QUOTES.md#bytespider) | — |

## 已镜像官方 IP 名单

| Feed ID | 厂商 | 状态 | 前缀数 | IPv4 地址数 | IPv6 前缀数 | 官方名单日期 (`creationTime`) | 我们看到的最近一次变化 |
| --- | --- | --- | ---: | ---: | ---: | --- | --- |
| `openai-gptbot` | OpenAI | mirror | 18 | 2,704 | 0 | 2026-09-22T02:00:07.000000 |  |
| `openai-searchbot` | OpenAI | mirror | 39 | 2,560 | 0 | 2026-01-02T11:00:00.000000 |  |
| `openai-chatgpt-user` | OpenAI | mirror | 364 | 71,344 | 0 | 2026-12-11T00:04:35.257489 |  |
| `anthropic-claude` | Anthropic | mirror | 15 | 1,069 | 0 | 2026-12-19T23:26:35Z |  |
| `perplexity-bot` | Perplexity | mirror | 21 | 21 | 0 | 2026-11-18T16:30:18.000000 |  |
| `perplexity-user` | Perplexity | mirror | 10 | 10 | 0 | 2026-10-28T16:48:51.000000 |  |
| `google-common-crawlers` | Google | mirror | 317 | 5,088 | 147 | 2026-12-22T15:55:40.000000 |  |
| `google-special-crawlers` | Google | mirror | 272 | 4,352 | 136 | 2026-12-22T15:55:40.000000 |  |
| `google-user-triggered-fetchers` | Google | mirror | 1,096 | 17,536 | 548 | 2026-12-22T15:55:40.000000 |  |
| `google-user-triggered-fetchers-google` | Google | mirror | 504 | 8,064 | 252 | 2026-12-22T15:55:40.000000 |  |
| `google-user-triggered-agents` | Google | mirror | 20 | 70,016 | 8 | 2026-12-22T15:55:40.000000 |  |
| `microsoft-bingbot` | Microsoft | mirror | 29 | 4,752 | 0 | 2024-01-03T10:00:00.121331 |  |
| `apple-applebot` | Apple | mirror | 24 | 4,752 | 0 | 2026-09-15T10:00:00.000000 |  |
| `duckduckgo-duckassistbot` | DuckDuckGo | mirror | 486 | 486 | 0 | 2026-09-01T12:44:58.000000 |  |
| `duckduckgo-duckduckbot` | DuckDuckGo | mirror | 486 | 486 | 0 | 2026-09-01T12:44:58.000000 |  |
| `commoncrawl-ccbot` | Common Crawl | mirror | 5 | 28 | 1 | 2026-08-11T13:40:00Z |  |
| `mistral-user` | Mistral | mirror | 4 | 4 | 0 | 2025-02-19T12:00:00.000000 |  |
| `mistral-index` | Mistral | mirror | 2 | 2 | 0 | 2026-04-19T12:00:00.000000 |  |
| `mistral-training` | Mistral | unavailable | — | — | — | — |  |
| `amazon-amazonbot` | Amazon | unavailable | — | — | — | — |  |
| `meta-crawlers` | Meta | unavailable | — | — | — | — |  |
| `bytedance-bytespider` | ByteDance | unavailable | — | — | — | — |  |

## 怎么用

- **直接读取 JSON**：`data/ip/<feed-id>.json`（规范化、去重、排序后的前缀列表）及汇总 [changes.json](./changes.json)。
- **订阅变化**：[feed.xml](https://raw.githubusercontent.com/A7s-AI/ai-crawler-changelog/main/feed.xml)（Atom 1.0）与 [CHANGELOG.md](./CHANGELOG.md)。
- **在 GitHub Actions 里检查站点 `robots.txt`**（完全在你的 runner 上运行，不向任何地方发送数据）：

```yaml
name: Check AI crawler access
on: [workflow_dispatch]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: A7s-AI/ai-crawler-changelog@v1
        with:
          url: "https://example.com"
          fail_on_blocked_search: "false"
```

用本仓镜像的官方前缀列表核验来访 IP 是否属于 `GPTBot`：

```js
import fs from "node:fs";
import net from "node:net";

// 核验一个来访 IP 是否属于官方 GPTBot 名单（零外部依赖，Node.js 22+）
const gptbot = JSON.parse(fs.readFileSync("data/ip/openai-gptbot.json", "utf8"));

function ipv4ToInt(ip) {
  return ip.split(".").reduce((acc, oct) => (acc << 8n) + BigInt(oct), 0n);
}

function isInCidrV4(ip, cidr) {
  const [base, bitsStr] = cidr.split("/");
  const shift = BigInt(32 - Number(bitsStr));
  return (ipv4ToInt(ip) >> shift) === (ipv4ToInt(base) >> shift);
}

export function isOfficialGptBot(ip) {
  if (net.isIPv4(ip) === false) return false;
  return gptbot.prefixes.some((cidr) => !cidr.includes(":") && isInCidrV4(ip, cidr));
}

console.log(isOfficialGptBot("4.227.36.1"));
```

## 协议

MIT License — 详见 [LICENSE](./LICENSE)。

由 [A7s](https://a7s.ai) 维护，A7s 用这份数据区分 AI 爬虫和真人。
