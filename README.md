# AI Crawler Changelog

What changed in AI crawlers, checked every day against each vendor's own pages.

[中文说明](./README.zh-CN.md) · [QUOTES](./QUOTES.md) · [CHANGELOG](./CHANGELOG.md) · [changes.json](./changes.json) · [feed.xml](https://raw.githubusercontent.com/A7s-AI/ai-crawler-changelog/main/feed.xml)

## Three Facts Worth Knowing

1. **Google, Microsoft, OpenAI, and Anthropic all announced support for the same `robots.txt` line (`User-agent: __usage_ai-training`)**, yet each differs on start date, conflict precedence, and side effects (see the table below).
2. **OpenAI added 32,768 IPv4 addresses twice in 2026**, on June 16 (9.129.0.0/17) and October 20 (widened to 9.129.0.0/16). That block is in the ChatGPT-User list, the one used when ChatGPT opens a page for someone.
3. **`Google-Agent` holds 70,016 IPv4 addresses while Google's common crawlers hold 5,088.** Verified directly against [user-triggered-agents.json](https://developers.google.com/static/crawling/ipranges/user-triggered-agents.json) and [common-crawlers.json](https://developers.google.com/static/crawling/ipranges/common-crawlers.json).

## Who Recognizes the Shared AI Training Signal (`__usage_ai-training`)

On 2026-10-30, Anthropic, Microsoft, Google, and OpenAI announced support for a shared AI training preference token (`__usage_ai-training`) in `robots.txt`:

```txt
User-agent: __usage_ai-training
Disallow: /
```

- **`User-agent: *` does not count**: Per the draft, wildcard `*` groups MUST NOT be interpreted as matching the policy token—you must write an explicit `User-agent: __usage_ai-training` group ([draft quotes](./QUOTES.md#shared-signal-draft)).
- **Usage preference only, not a crawl block**: It expresses how content may be used rather than stopping crawlers from fetching, and relies on voluntary compliance. To restrict crawling itself, keep crawler-specific `robots.txt` rules.
- **Still an Internet-Draft, not a finalized standard**: Defined in IETF AIPREF Internet-Draft [`draft-kelley-aipref-training-preference-signal-01`](https://www.ietf.org/archive/id/draft-kelley-aipref-training-preference-signal-01.txt) (First published 2026-10-30, updated to revision 01 on 2026-11-16 with unchanged rules; **expires 2027-05-20**); work in progress that may change or be replaced.

Manually read on 2026-12-24; checked automatically every day thereafter with alerts when official wording changes

| Vendor | Recognized Now? | Effective Date | Precedence vs. Vendor Token | Side Effects | Source Quotes |
| --- | --- | --- | --- | --- | --- |
| Anthropic | Yes, rolling out | 2026-10-30 | `ClaudeBot` rules | Not stated by vendor | [Quotes](./QUOTES.md#shared-signal-anthropic) |
| Microsoft | No | 2027-02-01 | Page-level `ai-training` | Legacy `NoArchive`/`NoCache` retired | [Quotes](./QUOTES.md#shared-signal-microsoft-bing) |
| Google | No | Early 2027 | `Google-Extended` rules | Also stops Gemini Apps grounding; Search unaffected | [Quotes](./QUOTES.md#shared-signal-google) |
| OpenAI | No | Coming months | Not stated by vendor | Not stated by vendor | [Quotes](./QUOTES.md#shared-signal-openai) |

### Vendor Details

- **Anthropic**: Started recognizing the signal on 2026-10-30 and rolling it out globally over time. For any path where `robots.txt` explicitly names `ClaudeBot`, Anthropic follows the `ClaudeBot` rule even if the general signal says otherwise; otherwise it follows the general signal. ([Quotes](./QUOTES.md#shared-signal-anthropic))
- **Microsoft**: Takes effect from 2027-02-01 as Microsoft crawls. Training and Grounding are independent and both default to `Allow`; page-level `ai-training` overrides `robots.txt`. Grounding has no `robots.txt` syntax—use page `<meta name="Bingbot" content="ai-grounding:disallow">` or HTTP header `X-Robots-Tag: Bingbot: ai-grounding:disallow`. Microsoft also offers `DisallowExtended` (`ai-grounding:disallowextended`), which limits grounding to Microsoft-operated experiences (AI Mode, AI Overview, Copilot, Microsoft 365) and excludes third-party grounding services such as Web IQ and grounding API in Foundry. ([Quotes](./QUOTES.md#shared-signal-microsoft-bing))
- **Google**: The 2026-10-30 blog post says `in 2027` while the `Google-Extended` documentation says `in early 2027`. When `Google-Extended` is not explicitly specified, Google plans to treat opting out via `__usage_ai-training` as disallowing `Google-Extended` (stopping both foundation-model training and Gemini Apps grounding, though mentions or links on other sites may still appear). No separate "no training, keep Gemini grounding" option is documented. Google Search inclusion and ranking are unaffected; AI Overviews and AI Mode are configured separately in Search Console. ([Quotes](./QUOTES.md#shared-signal-google))
- **OpenAI**: Plans to implement the signal `in the coming months` with no fixed date. The announcement states that existing `robots.txt` controls will continue to apply, but does not specify precedence when rules conflict with `GPTBot`. ([Quotes](./QUOTES.md#shared-signal-openai))

> **Microsoft Bing migration note (two official pages disagree)**:
> - Announcement ([Bing Blog](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/), automatically verified) says any new preference drops legacy tags site-wide: *"If we detect new AI Training or AI Grounding preferences on a site, we will disregard any NoArchive and NoCache preferences that may remain on that site."* ([Quotes](./QUOTES.md#shared-signal-microsoft-bing))
> - FAQ Q20 ([Bing FAQ](https://www.bing.com/webmasters/help/new-ai-preferences-2t1cc16d), manually verified in browser on 2026-12-24) scopes this to the matching use only: *"For the corresponding training or grounding use covered by a new preference, Microsoft disregards NoArchive and NoCache and will go back to the original definitions of these terms in traditional search."* ([Quotes](./QUOTES.md#bing-faq-q20))
> - **Takeaway**: The two official pages do not match. **The safest approach is to set both training and grounding together. If you only set training and do not record a temporary preference in Bing Webmaster Tools, grounding defaults to `Allow` after 2027-03-01 at the latest.**

### Microsoft Legacy Tags (`NoArchive` / `NoCache`) Retirement Timeline

| Date | Milestone | Source & Quote |
| --- | --- | --- |
| 2026-10-30 | Microsoft announces the new shared AI Training preference (`__usage_ai-training`) and separate page-level AI Grounding preference, replacing `NoArchive` and `NoCache` for AI uses. | [official post](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) · [quote](./QUOTES.md#bing-legacy-2026-10-30) |
| 2026-12-15 | Bing Webmaster Tools opens temporary Grounding transition preferences—only for sites already using `NoArchive` or `NoCache` as of this date. | [official post](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) · [quote](./QUOTES.md#bing-legacy-2026-12-15) |
| 2027-02-01 | Microsoft begins honoring the new AI Training and AI Grounding preferences as pages are crawled. | [official post](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) · [quote](./QUOTES.md#bing-legacy-2027-02-01) |
| 2027-03-01 | Legacy tags stop applying to both training and grounding. Pages without a temporary preference recorded in Bing Webmaster Tools default to `Allow` for grounding until Microsoft recrawls them and discovers the new page-level preference. | [official post](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) · [quote](./QUOTES.md#bing-legacy-2027-03-01) · [FAQ Q18](./QUOTES.md#bing-faq-q18) |
| 2027-09-30 | Latest expiry date for temporary Bing Webmaster Tools Grounding preferences (or earlier when Microsoft recrawls the page and reads its new on-page AI Grounding preference, whichever comes first). | [official post](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) · [quote](./QUOTES.md#bing-legacy-2027-09-30) |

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
- **2026-10-30** · Google: Google announced plans to support a shared AI training control in robots.txt (targeting 2027) ([source](https://developers.google.com/search/blog/2026/10/ai-training-control) · [quote](./QUOTES.md#google-training-signal-2026-10-30))
- **2026-10-30** · Microsoft (Bing): Microsoft Bing announced shared AI Training and separate AI Grounding preferences (effective 2027-02-01) ([source](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) · [quote](./QUOTES.md#microsoft-bing-training-signal-2026-10-30))
- **2026-10-30** · OpenAI: OpenAI announced it will honor a shared AI training preference signal in robots.txt (in the coming months) ([source](https://openai.com/index/helping-websites-express-ai-training-preferences/) · [quote](./QUOTES.md#openai-training-signal-2026-10-30))
- **2026-10-27** (source_first_seen) · OpenAI Combined (IPv4): 73,776 IPv4 (+16, prefixes +1 / -0)
- **2026-10-20** (source_first_seen) · OpenAI Combined (IPv4): 73,760 IPv4 (+32,768, prefixes +1 / -1)
- **2026-10-07** (source_first_seen) · OpenAI Combined (IPv4): 40,992 IPv4 (-16, prefixes +0 / -1)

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
| Microsoft | `Bingbot` | search | [Yes](./QUOTES.md#bingbot) | [JSON](https://www.bing.com/toolbox/bingbot.json) |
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
- **Subscribe to changes:** [feed.xml](https://raw.githubusercontent.com/A7s-AI/ai-crawler-changelog/main/feed.xml) (Atom 1.0) and [CHANGELOG.md](./CHANGELOG.md).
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
