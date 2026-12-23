# Verified Vendor Quotes & Exceptions

Every quote below is checked against its live official source page by `npm run verify:quotes` (`scripts/verify-quotes.mjs`).

## Crawler `robots.txt` Statements

<a id="gptbot"></a>
### OpenAI — `GPTBot`

- **Purpose**: `training`
- **User-Agent token**: `GPTBot`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://developers.openai.com/api/docs/bots
- **IP list**: https://openai.com/gptbot.json
- **Verbatim quote**: > "Disallowing GPTBot indicates a site’s content should not be used in training generative AI foundation models."
- **Quote source**: https://developers.openai.com/api/docs/bots

<a id="oai-searchbot"></a>
### OpenAI — `OAI-SearchBot`

- **Purpose**: `search`
- **User-Agent token**: `OAI-SearchBot`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://developers.openai.com/api/docs/bots
- **IP list**: https://openai.com/searchbot.json
- **Verbatim quote**: > "Use OAI-SearchBot in robots.txt to manage Search opt-outs and automatic crawling."
- **Quote source**: https://developers.openai.com/api/docs/bots

<a id="chatgpt-user"></a>
### OpenAI — `ChatGPT-User`

- **Purpose**: `user_fetch`
- **User-Agent token**: `ChatGPT-User`
- **Respects `robots.txt`**: May ignore
- **Official documentation**: https://developers.openai.com/api/docs/bots
- **IP list**: https://openai.com/chatgpt-user.json
- **Verbatim quote**: > "Because these actions are initiated by a user, robots.txt rules may not apply."
- **Quote source**: https://developers.openai.com/api/docs/bots

<a id="oai-adsbot"></a>
### OpenAI — `OAI-AdsBot`

- **Purpose**: `ads`
- **User-Agent token**: `OAI-AdsBot`
- **Respects `robots.txt`**: Not stated
- **Official documentation**: https://developers.openai.com/api/docs/bots
- **Quote**: Not stated on the verified official page.

<a id="claudebot"></a>
### Anthropic — `ClaudeBot`

- **Purpose**: `training`
- **User-Agent token**: `ClaudeBot`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- **IP list**: https://claude.com/crawling/bots.json
- **Verbatim quote**: > "Anthropic’s Bots respect “do not crawl” signals by honoring industry standard directives in robots.txt."
- **Quote source**: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler

<a id="claude-searchbot"></a>
### Anthropic — `Claude-SearchBot`

- **Purpose**: `search`
- **User-Agent token**: `Claude-SearchBot`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- **IP list**: https://claude.com/crawling/bots.json
- **Verbatim quote**: > "Anthropic’s Bots respect “do not crawl” signals by honoring industry standard directives in robots.txt."
- **Quote source**: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler

<a id="claude-user"></a>
### Anthropic — `Claude-User`

- **Purpose**: `user_fetch`
- **User-Agent token**: `Claude-User`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- **IP list**: https://claude.com/crawling/bots.json
- **Verbatim quote**: > "Anthropic’s Bots respect “do not crawl” signals by honoring industry standard directives in robots.txt."
- **Quote source**: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler

<a id="perplexitybot"></a>
### Perplexity — `PerplexityBot`

- **Purpose**: `search`
- **User-Agent token**: `PerplexityBot`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://docs.perplexity.ai/docs/resources/perplexity-crawlers
- **IP list**: https://www.perplexity.com/perplexitybot.json
- **Verbatim quote**: > "To ensure your site appears in search results, we recommend allowing PerplexityBot in your site’s robots.txt file"
- **Quote source**: https://docs.perplexity.ai/docs/resources/perplexity-crawlers

<a id="perplexity-user"></a>
### Perplexity — `Perplexity-User`

- **Purpose**: `user_fetch`
- **User-Agent token**: `Perplexity-User`
- **Respects `robots.txt`**: May ignore
- **Official documentation**: https://docs.perplexity.ai/docs/resources/perplexity-crawlers
- **IP list**: https://www.perplexity.com/perplexity-user.json
- **Verbatim quote**: > "Since a user requested the fetch, this fetcher generally ignores robots.txt rules."
- **Quote source**: https://docs.perplexity.ai/docs/resources/perplexity-crawlers

<a id="googlebot"></a>
### Google — `Googlebot`

- **Purpose**: `search`
- **User-Agent token**: `Googlebot`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://developers.google.com/crawling/docs/crawlers-fetchers/overview-google-crawlers?hl=en
- **IP list**: https://developers.google.com/static/crawling/ipranges/common-crawlers.json
- **Verbatim quote**: > "They always respect robots.txt rules for automatic crawls."
- **Quote source**: https://developers.google.com/crawling/docs/crawlers-fetchers/overview-google-crawlers?hl=en

<a id="google-extended"></a>
### Google — `Google-Extended`

- **Purpose**: `training`
- **User-Agent token**: `Google-Extended`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers?hl=en
- **Verbatim quote**: > "Crawling is done with existing Google user agent strings; the robots.txt user-agent token is used in a control capacity."
- **Quote source**: https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers?hl=en
- **Additional note**: Standalone robots.txt product token controlling training/grounding rather than a separate HTTP crawler.

<a id="googleother"></a>
### Google — `GoogleOther`

- **Purpose**: `other`
- **User-Agent token**: `GoogleOther`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers?hl=en
- **IP list**: https://developers.google.com/static/crawling/ipranges/common-crawlers.json
- **Verbatim quote**: > "They always respect robots.txt rules for automatic crawls."
- **Quote source**: https://developers.google.com/crawling/docs/crawlers-fetchers/overview-google-crawlers?hl=en

<a id="google-cloudvertexbot"></a>
### Google — `Google-CloudVertexBot`

- **Purpose**: `user_fetch`
- **User-Agent token**: `Google-CloudVertexBot`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers?hl=en
- **IP list**: https://developers.google.com/static/crawling/ipranges/common-crawlers.json
- **Verbatim quote**: > "They always respect robots.txt rules for automatic crawls."
- **Quote source**: https://developers.google.com/crawling/docs/crawlers-fetchers/overview-google-crawlers?hl=en

<a id="adsbot-google"></a>
### Google — `AdsBot-Google`

- **Purpose**: `ads`
- **User-Agent token**: `AdsBot-Google`
- **Respects `robots.txt`**: Yes, except `*`
- **Official documentation**: https://developers.google.com/crawling/docs/crawlers-fetchers/google-special-case-crawlers?hl=en
- **IP list**: https://developers.google.com/static/crawling/ipranges/special-crawlers.json
- **Verbatim quote**: > "For example, AdsBot ignores the global robots.txt user agent (*) with the ad publisher's permission."
- **Quote source**: https://developers.google.com/crawling/docs/crawlers-fetchers/google-special-case-crawlers?hl=en
- **Wildcard `*` exception**: Ignores global User-agent: * rules; only explicit AdsBot-Google rules apply.
  - Verbatim quote: > "For example, AdsBot ignores the global robots.txt user agent (*) with the ad publisher's permission."
  - Source: https://developers.google.com/crawling/docs/crawlers-fetchers/google-special-case-crawlers?hl=en

<a id="google-agent"></a>
### Google — `Google-Agent`

- **Purpose**: `user_fetch`
- **User-Agent token**: `Google-Agent`
- **Respects `robots.txt`**: May ignore
- **Official documentation**: https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers?hl=en
- **IP list**: https://developers.google.com/static/crawling/ipranges/user-triggered-agents.json
- **Verbatim quote**: > "Because the fetch was requested by a user, these fetchers generally ignore robots.txt rules."
- **Quote source**: https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers?hl=en

<a id="google-gemininotebook"></a>
### Google — `Google-GeminiNotebook`

- **Purpose**: `user_fetch`
- **User-Agent token**: `Google-GeminiNotebook`
- **Respects `robots.txt`**: May ignore
- **Official documentation**: https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers?hl=en
- **IP list**: https://developers.google.com/static/crawling/ipranges/user-triggered-fetchers.json
- **Verbatim quote**: > "Because the fetch was requested by a user, these fetchers generally ignore robots.txt rules."
- **Quote source**: https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers?hl=en
- **Additional note**: Formerly Google-NotebookLM (supported until August 2026).
  - Verbatim quote: > "Former agent (supported until August 2026) Google-NotebookLM"
  - Source: https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers?hl=en

<a id="bingbot"></a>
### Microsoft — `Bingbot`

- **Purpose**: `search`
- **User-Agent token**: `Bingbot`
- **Respects `robots.txt`**: Not stated
- **Official documentation**: https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0
- **IP list**: https://www.bing.com/toolbox/bingbot.json
- **Quote**: Not stated on the verified official page.

<a id="applebot"></a>
### Apple — `Applebot`

- **Purpose**: `search`
- **User-Agent token**: `Applebot`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://support.apple.com/en-us/119829
- **IP list**: https://search.developer.apple.com/applebot.json
- **Verbatim quote**: > "Applebot respects standard robots.txt directives in general search crawls that are targeted at Applebot."
- **Quote source**: https://support.apple.com/en-us/119829

<a id="applebot-extended"></a>
### Apple — `Applebot-Extended`

- **Purpose**: `training`
- **User-Agent token**: `Applebot-Extended`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://support.apple.com/en-us/119829
- **Verbatim quote**: > "Web publishers can opt-out from having their content used to train generative foundation models by disallowing Applebot-Extended in the robots.txt file."
- **Quote source**: https://support.apple.com/en-us/119829
- **Additional note**: Secondary robots.txt control token governing generative AI model training rather than a separate crawler.

<a id="duckassistbot"></a>
### DuckDuckGo — `DuckAssistBot`

- **Purpose**: `search`
- **User-Agent token**: `DuckAssistBot`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://duckduckgo.com/duckduckgo-help-pages/results/duckassistbot
- **IP list**: https://duckduckgo.com/duckassistbot.json
- **Verbatim quote**: > "Once you’ve updated the file to disallow the DuckAssistBot user agent, the change will take effect after 72 hours and DuckAssistBot will stop crawling your site."
- **Quote source**: https://duckduckgo.com/duckduckgo-help-pages/results/duckassistbot

<a id="duckduckbot"></a>
### DuckDuckGo — `DuckDuckBot`

- **Purpose**: `search`
- **User-Agent token**: `DuckDuckBot`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://duckduckgo.com/duckduckgo-help-pages/results/duckduckbot
- **IP list**: https://duckduckgo.com/duckduckbot.json
- **Verbatim quote**: > "DuckDuckBot respects https://robotstxt.org/."
- **Quote source**: https://duckduckgo.com/duckduckgo-help-pages/results/duckduckbot

<a id="meta-externalagent"></a>
### Meta — `Meta-ExternalAgent`

- **Purpose**: `training`
- **User-Agent token**: `Meta-ExternalAgent`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers
- **Verbatim quote**: > "We make it easy for site managers and content owners to indicate their preferences by using industry-standard practices like robots.txt"
- **Quote source**: https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers

<a id="meta-externalfetcher"></a>
### Meta — `Meta-ExternalFetcher`

- **Purpose**: `user_fetch`
- **User-Agent token**: `Meta-ExternalFetcher`
- **Respects `robots.txt`**: May ignore
- **Official documentation**: https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers
- **Verbatim quote**: > "Accordingly, this crawler may bypass robots.txt rules."
- **Quote source**: https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers

<a id="meta-webindexer"></a>
### Meta — `Meta-WebIndexer`

- **Purpose**: `search`
- **User-Agent token**: `Meta-WebIndexer`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers
- **Verbatim quote**: > "Allowing Meta-WebIndexer in your robots.txt file helps us cite and link to your content in Meta's AI products."
- **Quote source**: https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers

<a id="meta-externalads"></a>
### Meta — `Meta-ExternalAds`

- **Purpose**: `ads`
- **User-Agent token**: `Meta-ExternalAds`
- **Respects `robots.txt`**: Not stated
- **Official documentation**: https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers
- **Quote**: Not stated on the verified official page.

<a id="ccbot"></a>
### Common Crawl — `CCBot`

- **Purpose**: `training`
- **User-Agent token**: `CCBot`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://commoncrawl.org/ccbot
- **IP list**: https://index.commoncrawl.org/ccbot.json
- **Verbatim quote**: > "To prevent Common Crawl from crawling your website, include the following in your robots.txt: User-agent: CCBot Disallow: /"
- **Quote source**: https://commoncrawl.org/ccbot

<a id="mistralai-user"></a>
### Mistral — `MistralAI-User`

- **Purpose**: `user_fetch`
- **User-Agent token**: `MistralAI-User`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://docs.mistral.ai/robots
- **IP list**: https://mistral.ai/mistralai-user-ips.json
- **Verbatim quote**: > "MistralAI-User governs which sites these user requests can be made to."
- **Quote source**: https://docs.mistral.ai/robots

<a id="mistralai-index"></a>
### Mistral — `MistralAI-Index`

- **Purpose**: `search`
- **User-Agent token**: `MistralAI-Index`
- **Respects `robots.txt`**: Not stated
- **Official documentation**: https://docs.mistral.ai/robots
- **IP list**: https://mistral.ai/mistralai-index-ips.json
- **Quote**: Not stated on the verified official page.

<a id="mistralai-training"></a>
### Mistral — `MistralAI-Training`

- **Purpose**: `training`
- **User-Agent token**: `MistralAI-Training`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://docs.mistral.ai/robots
- **Verbatim quote**: > "Webmasters can disallow this user agent in their robots.txt file."
- **Quote source**: https://docs.mistral.ai/robots

<a id="amazonbot"></a>
### Amazon — `Amazonbot`

- **Purpose**: `training`
- **User-Agent token**: `Amazonbot`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://developer.amazon.com/docs/amazonbot/amazonbot
- **Verbatim quote**: > "Automated crawling from these listed user agents respects the Robots Exclusion Protocol, honoring the user-agent and the allow/disallow directives."
- **Quote source**: https://developer.amazon.com/docs/amazonbot/amazonbot

<a id="amzn-searchbot"></a>
### Amazon — `Amzn-SearchBot`

- **Purpose**: `search`
- **User-Agent token**: `Amzn-SearchBot`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://developer.amazon.com/docs/amazonbot/amazonbot
- **Verbatim quote**: > "Automated crawling from these listed user agents respects the Robots Exclusion Protocol, honoring the user-agent and the allow/disallow directives."
- **Quote source**: https://developer.amazon.com/docs/amazonbot/amazonbot

<a id="amzn-user"></a>
### Amazon — `Amzn-User`

- **Purpose**: `user_fetch`
- **User-Agent token**: `Amzn-User`
- **Respects `robots.txt`**: May ignore
- **Official documentation**: https://developer.amazon.com/docs/amazonbot/amazonbot
- **Verbatim quote**: > "Because actions taken by Amzn-User can be initiated by a user, it may not follow all robots.txt directives."
- **Quote source**: https://developer.amazon.com/docs/amazonbot/amazonbot

<a id="youbot"></a>
### You.com — `YouBot`

- **Purpose**: `search`
- **User-Agent token**: `YouBot`
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://you.com/docs/youbot
- **Verbatim quote**: > "Yes, YouBot fully respects robots.txt directives, including user-agent specific rules and crawl-delay settings."
- **Quote source**: https://you.com/docs/youbot

<a id="bytespider"></a>
### ByteDance — `Bytespider`

- **Purpose**: `training`
- **User-Agent token**: `Bytespider`
- **Respects `robots.txt`**: Not stated
- **Official documentation**: No official documentation found / 没有找到官方说明
- **Quote**: No official documentation found / 没有找到官方说明.

## Additional Verified Documentation Notes

<a id="anthropic-training-signal-2026-10-30"></a>
### 2026-10-30 — Anthropic: Anthropic began recognizing a machine-readable AI training preference signal

> "As of October 30, 2026, Anthropic has begun recognizing a machine-readable signal that lets website owners express a preference about whether their content may be used to train AI models."

Source: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler

<a id="google-gemininotebook-former-name"></a>
### 2026-08 — Google: Google-GeminiNotebook replaced former agent Google-NotebookLM (supported until August 2026)

> "Former agent (supported until August 2026) Google-NotebookLM"

Source: https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers?hl=en
