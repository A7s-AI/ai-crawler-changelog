# AI Crawler Changelog

每天核对各家官方页面，记录 AI 爬虫到底改了什么。

[English](./README.md) · [QUOTES](./QUOTES.md) · [CHANGELOG](./CHANGELOG.md) · [changes.json](./changes.json) · [feed.xml](./feed.xml)

## 三条值得知道的事实

1. **OpenAI 在 2026 年两次各新增 32,768 个 IPv4 地址**：分别是 6 月 16 日（9.129.0.0/17）和 10 月 20 日（扩至 9.129.0.0/16）。这段地址就在 ChatGPT-User 名单里，也就是 ChatGPT 替用户打开网页时用的那份。
2. **`Google-Agent` 拥有 70,016 个 IPv4 地址，而 Google 常规爬虫只有 5,088 个。** 数据直接核验自 [user-triggered-agents.json](https://developers.google.com/static/crawling/ipranges/user-triggered-agents.json) 与 [common-crawlers.json](https://developers.google.com/static/crawling/ipranges/common-crawlers.json)。
3. **Anthropic 其实公布了官方 IP 名单**：[claude.com/crawling/bots.json](https://claude.com/crawling/bots.json)（15 个前缀 / 1,069 个 IPv4 地址），直接挂在 [Anthropic 官方帮助页](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) 中。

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
- **2026-10-27** (来源仓库首次记录) · OpenAI Combined (IPv4)：73,776 个 IPv4（+16，前缀 +1 / -0）
- **2026-10-20** (来源仓库首次记录) · OpenAI Combined (IPv4)：73,760 个 IPv4（+32,768，前缀 +1 / -1）
- **2026-10-07** (来源仓库首次记录) · OpenAI Combined (IPv4)：40,992 个 IPv4（-16，前缀 +0 / -1）
- **2026-08** · Google：Google-GeminiNotebook 接替旧标识 Google-NotebookLM（旧标识支持至 2026 年 8 月）（[来源](https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers?hl=en) · [引文](./QUOTES.md#google-gemininotebook-former-name)）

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
| Microsoft | `Bingbot` | search | [未说明](./QUOTES.md#bingbot) | [JSON](https://www.bing.com/toolbox/bingbot.json) |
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
- **订阅变化**：[feed.xml](./feed.xml)（Atom 1.0）与 [CHANGELOG.md](./CHANGELOG.md)。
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
