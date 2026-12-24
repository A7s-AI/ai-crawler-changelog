# AI Crawler Changelog

Chronological record of observed changes across official AI crawler IP range lists and verified vendor documentation.

- Generated: `2026-12-23T04:12:51.785Z`
- Date labels: `official_live` = fetched directly from the vendor's published JSON; `source_first_seen` = first recorded date in [lord-alfred/ipranges](https://github.com/lord-alfred/ipranges) (CC0-1.0, combined OpenAI IPv4 only); `wayback_first_seen` = first seen in the Wayback Machine.

## Verified Documentation Changes

| Date | Vendor | Change | Source & Verbatim Quote |
| --- | --- | --- | --- |
| 2026-10-30 | Anthropic | Anthropic began recognizing a machine-readable AI training preference signal | [source](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) · [quote](./QUOTES.md#anthropic-training-signal-2026-10-30) |
| 2026-10-30 | Google | Google announced plans to support a shared AI training control in robots.txt (targeting 2027) | [source](https://developers.google.com/search/blog/2026/10/ai-training-control) · [quote](./QUOTES.md#google-training-signal-2026-10-30) |
| 2026-10-30 | Microsoft (Bing) | Microsoft Bing announced shared AI Training and separate AI Grounding preferences (effective 2027-02-01) | [source](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/) · [quote](./QUOTES.md#microsoft-bing-training-signal-2026-10-30) |
| 2026-10-30 | OpenAI | OpenAI announced it will honor a shared AI training preference signal in robots.txt (in the coming months) | [source](https://openai.com/index/helping-websites-express-ai-training-preferences/) · [quote](./QUOTES.md#openai-training-signal-2026-10-30) |
| 2026-08 | Google | Google-GeminiNotebook replaced former agent Google-NotebookLM (supported until August 2026) | [source](https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers?hl=en) · [quote](./QUOTES.md#google-gemininotebook-former-name) |

## Observed Events

| Date | Source | Feed | Prefixes | IPv4 IPs | Added / Removed |
| --- | --- | --- | ---: | ---: | --- |
| 2026-12-23 | Official live | Google Common Crawlers (`google-common-crawlers`) | 317 (baseline) | 5,088 | initial snapshot |
| 2026-12-23 | Official live | Google User-Triggered Agents (Google-Agent) (`google-user-triggered-agents`) | 20 (baseline) | 70,016 | initial snapshot |
| 2026-12-23 | Official live | Microsoft Bingbot (`microsoft-bingbot`) | 29 (baseline) | 4,752 | initial snapshot |
| 2026-12-23 | Official live | Anthropic Claude Crawlers (`anthropic-claude`) | 15 (baseline) | 1,069 | initial snapshot |
| 2026-12-23 | Official live | Apple Applebot (`apple-applebot`) | 24 (baseline) | 4,752 | initial snapshot |
| 2026-12-23 | Official live | Common Crawl CCBot (`commoncrawl-ccbot`) | 5 (baseline) | 28 | initial snapshot |
| 2026-12-23 | Official live | DuckDuckGo DuckAssistBot (`duckduckgo-duckassistbot`) | 486 (baseline) | 486 | initial snapshot |
| 2026-12-23 | Official live | DuckDuckGo DuckDuckBot (`duckduckgo-duckduckbot`) | 486 (baseline) | 486 | initial snapshot |
| 2026-12-23 | Official live | Google Special-Case Crawlers (`google-special-crawlers`) | 272 (baseline) | 4,352 | initial snapshot |
| 2026-12-23 | Official live | Google User-Triggered Fetchers (`google-user-triggered-fetchers`) | 1,096 (baseline) | 17,536 | initial snapshot |
| 2026-12-23 | Official live | Google User-Triggered Fetchers (Google) (`google-user-triggered-fetchers-google`) | 504 (baseline) | 8,064 | initial snapshot |
| 2026-12-23 | Official live | MistralAI-Index (`mistral-index`) | 2 (baseline) | 2 | initial snapshot |
| 2026-12-23 | Official live | MistralAI-User (`mistral-user`) | 4 (baseline) | 4 | initial snapshot |
| 2026-12-23 | Official live | OpenAI ChatGPT-User (`openai-chatgpt-user`) | 364 (baseline) | 71,344 | initial snapshot |
| 2026-12-23 | Official live | OpenAI GPTBot (`openai-gptbot`) | 18 (baseline) | 2,704 | initial snapshot |
| 2026-12-23 | Official live | OpenAI OAI-SearchBot (`openai-searchbot`) | 39 (baseline) | 2,560 | initial snapshot |
| 2026-12-23 | Official live | PerplexityBot (`perplexity-bot`) | 21 (baseline) | 21 | initial snapshot |
| 2026-12-23 | Official live | Perplexity-User (`perplexity-user`) | 10 (baseline) | 10 | initial snapshot |
| 2026-12-11 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 415 (-2) | 75,840 (-32) | +0 / -2 |
| 2026-12-04 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 417 (-1) | 75,872 (-16) | +0 / -1 |
| 2026-11-25 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 418 (+129) | 75,888 (+2,064) | +129 / -0 |
| 2026-11-25 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 289 (+1) | 73,824 (+16) | +1 / -0 |
| 2026-11-06 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 288 (+2) | 73,808 (+32) | +2 / -0 |
| 2026-10-27 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 286 (+1) | 73,776 (+16) | +1 / -0 |
| 2026-10-20 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 285 (0) | 73,760 (+32,768) | +1 / -1 |
| 2026-10-07 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 285 (-1) | 40,992 (-16) | +0 / -1 |
| 2026-10-06 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 286 (+5) | 41,008 (+80) | +5 / -0 |
| 2026-09-25 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 281 (+1) | 40,928 (+16) | +1 / -0 |
| 2026-09-22 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 280 (+1) | 40,912 (-704) | +4 / -3 |
| 2026-09-21 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 279 (+6) | 41,616 (+96) | +6 / -0 |
| 2026-09-18 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 273 (+2) | 41,520 (+32) | +2 / -0 |
| 2026-09-17 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 271 (+4) | 41,488 (+64) | +4 / -0 |
| 2026-09-11 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 267 (+5) | 41,424 (+80) | +5 / -0 |
| 2026-09-10 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 262 (+4) | 41,344 (+64) | +4 / -0 |
| 2026-09-09 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 258 (+1) | 41,280 (+16) | +1 / -0 |
| 2026-09-04 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 257 (+3) | 41,264 (+48) | +4 / -1 |
| 2026-08-14 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 254 (-5) | 41,216 (-80) | +0 / -5 |
| 2026-08-14 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 259 (-11) | 41,296 (-176) | +0 / -11 |
| 2026-08-13 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 270 (-6) | 41,472 (-96) | +0 / -6 |
| 2026-08-13 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 276 (-12) | 41,568 (-192) | +0 / -12 |
| 2026-08-12 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 288 (-6) | 41,760 (-96) | +0 / -6 |
| 2026-08-12 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 294 (-12) | 41,856 (-192) | +0 / -12 |
| 2026-08-10 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 306 (-2) | 42,048 (-32) | +0 / -2 |
| 2026-08-07 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 308 (-6) | 42,080 (-96) | +3 / -9 |
| 2026-08-07 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 314 (-3) | 42,176 (-48) | +1 / -4 |
| 2026-08-06 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 317 (-10) | 42,224 (-160) | +0 / -10 |
| 2026-08-05 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 327 (-12) | 42,384 (-192) | +0 / -12 |
| 2026-08-05 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 339 (-33) | 42,576 (-528) | +7 / -40 |
| 2026-07-30 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 372 (-2) | 43,104 (-32) | +0 / -2 |
| 2026-07-30 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 374 (+38) | 43,136 (+608) | +40 / -2 |
| 2026-07-23 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 336 (0) | 42,528 (0) | +1 / -1 |
| 2026-07-21 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 336 (0) | 42,528 (0) | +1 / -1 |
| 2026-07-20 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 336 (0) | 42,528 (0) | +1 / -1 |
| 2026-07-18 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 336 (+6) | 42,528 (+96) | +6 / -0 |
| 2026-07-17 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 330 (+14) | 42,432 (+224) | +15 / -1 |
| 2026-07-16 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 316 (0) | 42,208 (0) | +4 / -4 |
| 2026-07-15 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 316 (0) | 42,208 (0) | +1 / -1 |
| 2026-07-15 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 316 (0) | 42,208 (0) | +1 / -1 |
| 2026-07-15 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 316 (0) | 42,208 (0) | +1 / -1 |
| 2026-07-15 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 316 (0) | 42,208 (0) | +2 / -2 |
| 2026-07-14 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 316 (0) | 42,208 (0) | +1 / -1 |
| 2026-07-11 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 316 (0) | 42,208 (0) | +4 / -4 |
| 2026-07-08 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 316 (+12) | 42,208 (+192) | +14 / -2 |
| 2026-07-08 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 304 (0) | 42,016 (0) | +2 / -2 |
| 2026-07-06 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 304 (0) | 42,016 (0) | +1 / -1 |
| 2026-06-24 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 304 (0) | 42,016 (0) | +1 / -1 |
| 2026-06-16 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 304 (+1) | 42,016 (+32,768) | +1 / -0 |
| 2026-06-10 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 303 (+6) | 9,248 (+96) | +6 / -0 |
| 2026-05-21 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 297 (-3) | 9,152 (-48) | +0 / -3 |
| 2026-05-18 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 300 (+2) | 9,200 (+32) | +2 / -0 |
| 2026-05-16 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 298 (+8) | 9,168 (+128) | +8 / -0 |
| 2026-04-29 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 290 (+6) | 9,040 (+96) | +6 / -0 |
| 2026-04-24 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 284 (+4) | 8,944 (+64) | +4 / -0 |
| 2026-04-21 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 280 (-8) | 8,880 (-128) | +0 / -8 |
| 2026-03-25 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 288 (-2) | 9,008 (-32) | +0 / -2 |
| 2026-03-23 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 290 (+6) | 9,040 (+96) | +6 / -0 |
| 2026-03-10 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 284 (+2) | 8,944 (+32) | +2 / -0 |
| 2026-03-07 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 282 (+6) | 8,912 (+96) | +6 / -0 |
| 2026-03-03 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 276 (-4) | 8,816 (-64) | +0 / -4 |
| 2026-02-28 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 280 (+4) | 8,880 (+64) | +4 / -0 |
| 2026-02-21 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 276 (+2) | 8,816 (+32) | +2 / -0 |
| 2026-02-10 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 274 (+4) | 8,784 (+64) | +4 / -0 |
| 2026-01-14 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 270 (+12) | 8,720 (+192) | +12 / -0 |
| 2026-01-07 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 258 (+14) | 8,528 (+224) | +14 / -0 |
| 2026-01-05 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 244 (+1) | 8,304 (+16) | +1 / -0 |
| 2025-12-12 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 243 (+1) | 8,288 (+16) | +1 / -0 |
| 2025-11-26 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 242 (+30) | 8,272 (+480) | +30 / -0 |
| 2025-11-14 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 212 (-33) | 7,792 (-159) | +0 / -33 |
| 2025-11-08 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 245 (+8) | 7,951 (+1,024) | +8 / -0 |
| 2025-11-08 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 237 (-2) | 6,927 (-32) | +0 / -2 |
| 2025-11-03 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 239 (+10) | 6,959 (+160) | +10 / -0 |
| 2025-10-29 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 229 (+20) | 6,799 (+170) | +20 / -0 |
| 2025-10-24 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 209 (+2) | 6,629 (+256) | +2 / -0 |
| 2025-10-18 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 207 (+1) | 6,373 (+16) | +1 / -0 |
| 2025-10-16 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 206 (+4) | 6,357 (+64) | +4 / -0 |
| 2025-10-15 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 202 (-4) | 6,293 (-64) | +0 / -4 |
| 2025-10-08 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 206 (+4) | 6,357 (+64) | +4 / -0 |
| 2025-10-08 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 202 (-4) | 6,293 (-64) | +0 / -4 |
| 2025-10-07 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 206 (+1) | 6,357 (+16) | +1 / -0 |
| 2025-10-07 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 205 (+7) | 6,341 (+896) | +7 / -0 |
| 2025-10-06 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 198 (+23) | 5,445 (+149) | +23 / -0 |
| 2025-09-30 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 175 (-1) | 5,296 (-16) | +0 / -1 |
| 2025-09-29 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 176 (+4) | 5,312 (+528) | +4 / -0 |
| 2025-09-22 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 172 (+2) | 4,784 (+32) | +2 / -0 |
| 2025-09-20 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 170 (-2) | 4,752 (-32) | +0 / -2 |
| 2025-09-12 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 172 (+2) | 4,784 (+32) | +2 / -0 |
| 2025-09-10 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 170 (+2) | 4,752 (+32) | +2 / -0 |
| 2025-08-27 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 168 (+1) | 4,720 (+16) | +1 / -0 |
| 2025-08-27 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 167 (+1) | 4,704 (+16) | +1 / -0 |
| 2025-08-26 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 166 (+2) | 4,688 (+32) | +2 / -0 |
| 2025-08-22 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 164 (+2) | 4,656 (+32) | +2 / -0 |
| 2025-08-19 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 162 (+3) | 4,624 (+48) | +3 / -0 |
| 2025-08-15 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 159 (+4) | 4,576 (+64) | +4 / -0 |
| 2025-08-13 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 155 (+2) | 4,512 (+32) | +2 / -0 |
| 2025-08-12 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 153 (+3) | 4,480 (+48) | +3 / -0 |
| 2025-08-07 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 150 (+18) | 4,432 (+288) | +18 / -0 |
| 2025-06-11 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 132 (+16) | 4,144 (+256) | +16 / -0 |
| 2025-06-06 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 116 (+1) | 3,888 (+16) | +1 / -0 |
| 2025-06-04 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 115 (+18) | 3,872 (+288) | +18 / -0 |
| 2025-05-23 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 97 (+2) | 3,584 (+512) | +2 / -0 |
| 2025-05-16 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 95 (+3) | 3,072 (+48) | +3 / -0 |
| 2025-05-14 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 92 (+20) | 3,024 (+320) | +20 / -0 |
| 2025-04-30 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 72 (+24) | 2,704 (+384) | +32 / -8 |
| 2025-04-29 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 48 (+1) | 2,320 (+16) | +1 / -0 |
| 2025-04-16 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 47 (-1) | 2,304 (-16) | +0 / -1 |
| 2025-04-12 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 48 (+1) | 2,320 (+16) | +1 / -0 |
| 2025-04-11 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 47 (-1) | 2,304 (-16) | +0 / -1 |
| 2025-04-04 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 48 (+4) | 2,320 (+64) | +4 / -0 |
| 2025-04-02 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 44 (+5) | 2,256 (+80) | +5 / -0 |
| 2025-04-02 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 39 (+1) | 2,176 (+16) | +1 / -0 |
| 2025-03-25 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 38 (+4) | 2,160 (+304) | +5 / -1 |
| 2025-03-19 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 34 (-1) | 1,856 (-256) | +0 / -1 |
| 2025-02-27 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 35 (0) | 2,112 (0) | +5 / -5 |
| 2025-02-25 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 35 (+33) | 2,112 (+1,600) | +33 / -0 |
| 2023-12-01 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 2 (-9) | 512 (-144) | +1 / -10 |
| 2023-10-05 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 11 (+1) | 656 (+256) | +1 / -0 |
| 2023-09-14 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 10 (+1) | 400 (+256) | +1 / -0 |
| 2023-08-10 | Source first seen | OpenAI Combined (IPv4) (`openai-combined-ipv4`) | 9 (baseline) | 144 | initial snapshot |
