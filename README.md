# AI Crawler Changelog

What changed in AI crawlers, checked every day against each vendor's own pages.

[中文说明](./README.zh-CN.md) · [QUOTES](./QUOTES.md) · [CHANGELOG](./CHANGELOG.md) · [changes.json](./changes.json) · [feed.xml](./feed.xml)

## Three Facts Worth Knowing

1. **OpenAI added 32,768 IPv4 addresses twice in 2026**, on June 16 (9.129.0.0/17) and October 20 (widened to 9.129.0.0/16). That block is in the ChatGPT-User list, the one used when ChatGPT opens a page for someone.
2. **`Google-Agent` holds 70,016 IPv4 addresses while Google's common crawlers hold 5,088.** Verified directly against [user-triggered-agents.json](https://developers.google.com/static/crawling/ipranges/user-triggered-agents.json) and [common-crawlers.json](https://developers.google.com/static/crawling/ipranges/common-crawlers.json).
3. **Anthropic publishes an official IP list:** [claude.com/crawling/bots.json](https://claude.com/crawling/bots.json) (15 prefixes / 1,069 IPv4 addresses), linked directly from [Anthropic's crawler help article](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler).

## OpenAI Combined IPv4 Addresses (Since 2025-02-25)

![OpenAI Combined Crawler IPv4 Addresses](assets/openai-combined-ipv4.svg)

Combined across `gptbot.json`, `searchbot.json`, and `chatgpt-user.json` (IPv4 only, not `ChatGPT-User` alone). Dates come from [lord-alfred/ipranges](https://github.com/lord-alfred/ipranges) (`CC0-1.0`, `source_first_seen`), not OpenAI publish timestamps. Plotted from `2025-02-25` onward because earlier records may have tracked fewer lists.

## Recent Changes

- **2026-12-11** (source_first_seen) · OpenAI Combined (IPv4): 75,840 IPv4 (-32, prefixes +0 / -2)
- **2026-12-04** (source_first_seen) · OpenAI Combined (IPv4): 75,872 IPv4 (-16, prefixes +0 / -1)
- **2026-11-25** (source_first_seen) · OpenAI Combined (IPv4): 75,888 IPv4 (+2,064, prefixes +129 / -0)
- **2026-11-25** (source_first_seen) · OpenAI Combined (IPv4): 73,824 IPv4 (+16, prefixes +1 / -0)
- **2026-11-06** (source_first_seen) · OpenAI Combined (IPv4): 73,808 IPv4 (+32, prefixes +2 / -0)
- **2026-10-30** · Anthropic: Anthropic began recognizing a machine-readable AI training preference signal ([source](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) · [quote](./QUOTES.md#anthropic-training-signal-2026-10-30))
- **2026-10-27** (source_first_seen) · OpenAI Combined (IPv4): 73,776 IPv4 (+16, prefixes +1 / -0)
- **2026-10-20** (source_first_seen) · OpenAI Combined (IPv4): 73,760 IPv4 (+32,768, prefixes +1 / -1)
- **2026-10-07** (source_first_seen) · OpenAI Combined (IPv4): 40,992 IPv4 (-16, prefixes +0 / -1)
- **2026-08** · Google: Google-GeminiNotebook replaced former agent Google-NotebookLM (supported until August 2026) ([source](https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers?hl=en) · [quote](./QUOTES.md#google-gemininotebook-former-name))

## Crawlers

Click any `robots.txt` label to read the full verbatim quote, wildcard exceptions, and official source link in [QUOTES.md](./QUOTES.md).

| Vendor | Name | Purpose | `robots.txt` | IP List |
| --- | --- | --- | --- | --- |
| OpenAI | `GPTBot` | training | [Yes](./QUOTES.md#gptbot) | [JSON](https://openai.com/gptbot.json) |
| OpenAI | `OAI-SearchBot` | search | [Yes](./QUOTES.md#oai-searchbot) | [JSON](https://openai.com/searchbot.json) |
| OpenAI | `ChatGPT-User` | user_fetch | [May ignore](./QUOTES.md#chatgpt-user) | [JSON](https://openai.com/chatgpt-user.json) |
| OpenAI | `OAI-AdsBot` | ads | [Not stated](./QUOTES.md#oai-adsbot) | — |
| Anthropic | `ClaudeBot` | training | [Yes](./QUOTES.md#claudebot) | [JSON](https://claude.com/crawling/bots.json) |
| Anthropic | `Claude-SearchBot` | search | [Yes](./QUOTES.md#claude-searchbot) | [JSON](https://claude.com/crawling/bots.json) |
| Anthropic | `Claude-User` | user_fetch | [Yes](./QUOTES.md#claude-user) | [JSON](https://claude.com/crawling/bots.json) |
| Perplexity | `PerplexityBot` | search | [Yes](./QUOTES.md#perplexitybot) | [JSON](https://www.perplexity.com/perplexitybot.json) |
| Perplexity | `Perplexity-User` | user_fetch | [May ignore](./QUOTES.md#perplexity-user) | [JSON](https://www.perplexity.com/perplexity-user.json) |
| Google | `Googlebot` | search | [Yes](./QUOTES.md#googlebot) | [JSON](https://developers.google.com/static/crawling/ipranges/common-crawlers.json) |
| Google | `Google-Extended` | training | [Yes](./QUOTES.md#google-extended) | — |
| Google | `GoogleOther` | other | [Yes](./QUOTES.md#googleother) | [JSON](https://developers.google.com/static/crawling/ipranges/common-crawlers.json) |
| Google | `Google-CloudVertexBot` | user_fetch | [Yes](./QUOTES.md#google-cloudvertexbot) | [JSON](https://developers.google.com/static/crawling/ipranges/common-crawlers.json) |
| Google | `AdsBot-Google` | ads | [Yes, except `*`](./QUOTES.md#adsbot-google) | [JSON](https://developers.google.com/static/crawling/ipranges/special-crawlers.json) |
| Google | `Google-Agent` | user_fetch | [May ignore](./QUOTES.md#google-agent) | [JSON](https://developers.google.com/static/crawling/ipranges/user-triggered-agents.json) |
| Google | `Google-GeminiNotebook` | user_fetch | [May ignore](./QUOTES.md#google-gemininotebook) | [JSON](https://developers.google.com/static/crawling/ipranges/user-triggered-fetchers.json) |
| Microsoft | `Bingbot` | search | [Not stated](./QUOTES.md#bingbot) | [JSON](https://www.bing.com/toolbox/bingbot.json) |
| Apple | `Applebot` | search | [Yes](./QUOTES.md#applebot) | [JSON](https://search.developer.apple.com/applebot.json) |
| Apple | `Applebot-Extended` | training | [Yes](./QUOTES.md#applebot-extended) | — |
| DuckDuckGo | `DuckAssistBot` | search | [Yes](./QUOTES.md#duckassistbot) | [JSON](https://duckduckgo.com/duckassistbot.json) |
| DuckDuckGo | `DuckDuckBot` | search | [Yes](./QUOTES.md#duckduckbot) | [JSON](https://duckduckgo.com/duckduckbot.json) |
| Meta | `Meta-ExternalAgent` | training | [Yes](./QUOTES.md#meta-externalagent) | — |
| Meta | `Meta-ExternalFetcher` | user_fetch | [May ignore](./QUOTES.md#meta-externalfetcher) | — |
| Meta | `Meta-WebIndexer` | search | [Yes](./QUOTES.md#meta-webindexer) | — |
| Meta | `Meta-ExternalAds` | ads | [Not stated](./QUOTES.md#meta-externalads) | — |
| Common Crawl | `CCBot` | training | [Yes](./QUOTES.md#ccbot) | [JSON](https://index.commoncrawl.org/ccbot.json) |
| Mistral | `MistralAI-User` | user_fetch | [Yes](./QUOTES.md#mistralai-user) | [JSON](https://mistral.ai/mistralai-user-ips.json) |
| Mistral | `MistralAI-Index` | search | [Not stated](./QUOTES.md#mistralai-index) | [JSON](https://mistral.ai/mistralai-index-ips.json) |
| Mistral | `MistralAI-Training` | training | [Yes](./QUOTES.md#mistralai-training) | — |
| Amazon | `Amazonbot` | training | [Yes](./QUOTES.md#amazonbot) | — |
| Amazon | `Amzn-SearchBot` | search | [Yes](./QUOTES.md#amzn-searchbot) | — |
| Amazon | `Amzn-User` | user_fetch | [May ignore](./QUOTES.md#amzn-user) | — |
| You.com | `YouBot` | search | [Yes](./QUOTES.md#youbot) | — |
| ByteDance | `Bytespider` | training | [Not stated](./QUOTES.md#bytespider) | — |

## Mirrored IP Feeds

| Feed ID | Vendor | Status | Prefixes | IPv4 IPs | IPv6 Prefixes | Official List Date (`creationTime`) | Last Observed Change |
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

## How to Use

- **Read mirrored JSON directly:** `data/ip/<feed-id>.json` (normalized, deduplicated, sorted prefixes) and [changes.json](./changes.json).
- **Subscribe to changes:** [feed.xml](./feed.xml) (Atom 1.0) and [CHANGELOG.md](./CHANGELOG.md).
- **Check your site's `robots.txt` in GitHub Actions** (runs on your runner and sends nothing anywhere):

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

Verify whether a visitor IP belongs to `GPTBot` using the mirrored prefix list:

```js
import fs from "node:fs";
import net from "node:net";

// Verify whether a visitor IP belongs to the official GPTBot IP list (zero deps, Node.js 22+)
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

## License

MIT License — see [LICENSE](./LICENSE).

Maintained by [A7s](https://a7s.ai), which uses this data to separate AI crawlers from human visitors.
