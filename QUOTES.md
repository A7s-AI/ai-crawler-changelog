# Verified Vendor Quotes & Exceptions

Every quote below is checked against its live official source page by `npm run verify:quotes` (`scripts/verify-quotes.mjs`), except quotes marked `Manually verified` (标了 `Manually verified` 的除外).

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
- **Respects `robots.txt`**: Yes
- **Official documentation**: https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0
- **IP list**: https://www.bing.com/toolbox/bingbot.json
- **Verbatim quote**: > "An Allow setting does not override a robots.txt rule blocking Bingbot from crawling."
- **Quote source**: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/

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

## Shared AI Training Preference Signal (`__usage_ai-training`)

Last verified: `2026-12-24`.

<a id="shared-signal-draft"></a>
### IETF Internet-Draft — `draft-kelley-aipref-training-preference-signal-01`

- **Status**: Internet-Draft (first published `2026-10-30`, updated to revision 01 on `2026-11-16`, expires `2027-05-20` — work in progress, not a finalized standard)
- **Source**: https://www.ietf.org/archive/id/draft-kelley-aipref-training-preference-signal-01.txt
- **Internet-Draft status and expiry**:
  > "This Internet-Draft will expire on 20 May 2027."
  - Source: https://www.ietf.org/archive/id/draft-kelley-aipref-training-preference-signal-01.txt
- **Wildcard User-Agent: * does not match**:
  > "However, wildcard groups (i.e., User-Agent: *) MUST NOT be interpreted as matching the policy token."
  - Source: https://www.ietf.org/archive/id/draft-kelley-aipref-training-preference-signal-01.txt
- **Usage preference only, not a crawl directive**:
  > "This policy token is not a directive for crawling behavior."
  - Source: https://www.ietf.org/archive/id/draft-kelley-aipref-training-preference-signal-01.txt

<a id="shared-signal-anthropic"></a>
### Anthropic — `__usage_ai-training`

- **Recognized now**: Yes, rolling out
- **Effective date**: 2026-10-30
- **Last verified**: `2026-12-24`
- **Start date (2026-10-30)**:
  > "As of October 30, 2026, Anthropic has begun recognizing a machine-readable signal that lets website owners express a preference about whether their content may be used to train AI models."
  - Source: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- **Gradual global rollout**:
  > "We’re rolling this out across all of our services over time and globally, and will provide updates on our progress."
  - Source: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- **ClaudeBot precedence over general signal**:
  > "If your robots.txt file names ClaudeBot, we follow that rule, even if your general setting says something different."
  - Source: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler

<a id="shared-signal-microsoft-bing"></a>
### Microsoft — `__usage_ai-training`

- **Recognized now**: No
- **Effective date**: 2027-02-01
- **Last verified**: `2026-12-24`
- **Blog (2026-10-30): effective date and scope**:
  > "Starting February 1, 2027, Microsoft will honor the new preferences as it crawls: AI Training preferences in robots.txt apply to the relevant site or path, while page-level AI Training and AI Grounding preferences apply to individual pages."
  - Source: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/
- **Blog (2026-10-30): page-level overrides robots.txt**:
  > "The new AI Training preference set at a page level overrides the robots.txt setting."
  - Source: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/
- **Blog (2026-10-30): disregarding legacy NoArchive/NoCache site-wide**:
  > "If we detect new AI Training or AI Grounding preferences on a site, we will disregard any NoArchive and NoCache preferences that may remain on that site."
  - Source: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/
- **Blog (2026-10-30): default to Allow for both independent settings**:
  > "Both default to Allow when no applicable preference is published."
  - Source: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/
- **Blog (2026-10-30): no robots.txt syntax for Grounding**:
  > "There is no site-wide robots.txt grounding preference."
  - Source: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/
- **Blog (2026-10-30): DisallowExtended definition**:
  > "Limit grounding use to Microsoft-operated products only: content can inform responses in experiences such as AI Mode, AI Overview, Copilot, and Microsoft 365, but not through grounding services Microsoft provides to third parties, such as Web IQ and grounding API in Foundry."
  - Source: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/
- **Blog (2026-10-30): DisallowExtended syntax**:
  > "Use ai-grounding:disallowextended for the other grounding preferences."
  - Source: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/
<a id="bing-faq-q18"></a>
- **Bing Webmaster Tools FAQ Q18: March 1 deadline and recrawl gap**:
  > "If you do not record a temporary grounding preference in Bing Webmaster Tools by March 1, 2027, pages using NoArchive or NoCache default to Allow for grounding until Microsoft recrawls them and discovers the new page-level AI Grounding preference. Publishing the page-level preference alone does not make it effective before recrawl."
  - Source: https://www.bing.com/webmasters/help/new-ai-preferences-2t1cc16d
  - Verification note: Manually verified in browser on 2026-12-24; unreadable by automated fetch (2026-12-24 在浏览器里人工核对，程序抓不到).
<a id="bing-faq-q20"></a>
- **Bing Webmaster Tools FAQ Q20: per-use disregard of NoArchive/NoCache**:
  > "For the corresponding training or grounding use covered by a new preference, Microsoft disregards NoArchive and NoCache and will go back to the original definitions of these terms in traditional search."
  - Source: https://www.bing.com/webmasters/help/new-ai-preferences-2t1cc16d
  - Verification note: Manually verified in browser on 2026-12-24; unreadable by automated fetch (2026-12-24 在浏览器里人工核对，程序抓不到).
<a id="bing-faq-q21"></a>
- **Bing Webmaster Tools FAQ Q21: future syntax changes and advance notice**:
  > "As the work progresses toward a final standard, Microsoft intends to support it and will provide advance notice of any syntax changes."
  - Source: https://www.bing.com/webmasters/help/new-ai-preferences-2t1cc16d
  - Verification note: Manually verified in browser on 2026-12-24; unreadable by automated fetch (2026-12-24 在浏览器里人工核对，程序抓不到).

<a id="shared-signal-google"></a>
### Google — `__usage_ai-training`

- **Recognized now**: No
- **Effective date**: Early 2027
- **Last verified**: `2026-12-24`
- **Blog (2026-10-30): planned timeline**:
  > "We aim to support this new control along with other AI providers in 2027, and will provide updates on our progress."
  - Source: https://developers.google.com/search/blog/2026/10/ai-training-control
- **Blog (2026-10-30): fallback to Google-Extended**:
  > "When a website uses this policy token to opt out of training in its robots.txt file (and Google-Extended is not explicitly specified), Google plans to interpret that as if the publisher had disallowed Google-Extended."
  - Source: https://developers.google.com/search/blog/2026/10/ai-training-control
- **Google-Extended docs: early 2027 timeline**:
  > "Google intends to support the shared machine-readable training preference signal (with user-agent: __usage_ai-training) in early 2027."
  - Source: https://developers.google.com/crawling/docs/google-extended
- **Google-Extended docs: Search inclusion and ranking unaffected**:
  > "Google-Extended doesn't impact a site's inclusion in Google Search nor is it used as a ranking signal in Google Search."
  - Source: https://developers.google.com/crawling/docs/google-extended
- **Google-Extended docs: AI Overviews & AI Mode via Search Console**:
  > "To manage whether your content is used for grounding in generative AI features on Google Search (such as AI Overviews and AI Mode), use the Search generative AI control in Google Search Console."
  - Source: https://developers.google.com/crawling/docs/google-extended
- **Blog (2026-10-30): allowing Google-Extended enables Gemini Apps grounding**:
  > "Websites that specifically allow Google-Extended are eligible to appear in responses and receive clicks via grounding in Gemini Apps."
  - Source: https://developers.google.com/search/blog/2026/10/ai-training-control
- **Google-Extended docs: restricts downstream training and non-Search grounding**:
  > "Google's systems then apply the status to restrict downstream training and non-Search grounding for pages and sites that have disallowed Google-Extended."
  - Source: https://developers.google.com/crawling/docs/google-extended
- **Google-Extended docs: third-party mentions**:
  > "Even if your website disallows Google-Extended, if other websites (that haven't disallowed Google-Extended) mention or link to your site, then your site might be mentioned or linked to in generative AI responses as a result."
  - Source: https://developers.google.com/crawling/docs/google-extended

<a id="shared-signal-openai"></a>
### OpenAI — `__usage_ai-training`

- **Recognized now**: No
- **Effective date**: Coming months
- **Last verified**: `2026-12-24`
- **Planned rollout timeframe**:
  > "We aim to implement the signal in the coming months, and will share another update with details about our implementation when we do so."
  - Source: https://openai.com/index/helping-websites-express-ai-training-preferences/
- **Existing crawler controls remain (conflict precedence not stated)**:
  > "This new signal will not replace the controls we already provide through robots.txt."
  - Source: https://openai.com/index/helping-websites-express-ai-training-preferences/

<a id="microsoft-legacy-timeline"></a>
### Microsoft Legacy Tags (`NoArchive` / `NoCache`) Retirement Timeline

<a id="bing-legacy-2026-10-30"></a>
- **2026-10-30** — Microsoft announces the new shared AI Training preference (`__usage_ai-training`) and separate page-level AI Grounding preference, replacing `NoArchive` and `NoCache` for AI uses.
  > "These preferences will replace existing Microsoft preferences NoArchive and NoCache for training and grounding, allowing for greater flexibility and enhanced preference clarity."
  - Source: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/
<a id="bing-legacy-2026-12-15"></a>
- **2026-12-15** — Bing Webmaster Tools opens temporary Grounding transition preferences—only for sites already using `NoArchive` or `NoCache` as of this date.
  > "December 15, 2026 – temporary grounding transition preferences open in Bing Webmaster Tools: this transition applies only to and is only available for sites using NoArchive or NoCache as of that date."
  - Source: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/
<a id="bing-legacy-2027-02-01"></a>
- **2027-02-01** — Microsoft begins honoring the new AI Training and AI Grounding preferences as pages are crawled.
  > "February 1, 2027 – new preferences begin taking effect: Microsoft starts honoring AI Training and AI Grounding preferences as pages are crawled."
  - Source: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/
<a id="bing-legacy-2027-03-01"></a>
- **2027-03-01** — Legacy tags stop applying to both training and grounding. Pages without a temporary preference recorded in Bing Webmaster Tools default to `Allow` for grounding until Microsoft recrawls them and discovers the new page-level preference.
  > "To maintain your chosen preferences, complete the steps above by March 1, 2027; after that date, NoArchive and NoCache will no longer be read as a preference for training or grounding."
  - Source: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/ · Related manual quote: [FAQ](#bing-faq-q18)
<a id="bing-legacy-2027-09-30"></a>
- **2027-09-30** — Latest expiry date for temporary Bing Webmaster Tools Grounding preferences (or earlier when Microsoft recrawls the page and reads its new on-page AI Grounding preference, whichever comes first).
  > "September 30, 2027 – temporary preferences expire: a temporary grounding preference remains in effect until this date or until Microsoft recrawls the page and discovers its new AI Grounding preference, whichever occurs first."
  - Source: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/

## Additional Verified Documentation Notes

<a id="anthropic-training-signal-2026-10-30"></a>
### 2026-10-30 — Anthropic: Anthropic began recognizing a machine-readable AI training preference signal

> "As of October 30, 2026, Anthropic has begun recognizing a machine-readable signal that lets website owners express a preference about whether their content may be used to train AI models."

Source: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler

<a id="google-training-signal-2026-10-30"></a>
### 2026-10-30 — Google: Google announced plans to support a shared AI training control in robots.txt (targeting 2027)

> "Today, we're announcing our plans to support a shared AI training control in robots.txt."

Source: https://developers.google.com/search/blog/2026/10/ai-training-control

<a id="microsoft-bing-training-signal-2026-10-30"></a>
### 2026-10-30 — Microsoft (Bing): Microsoft Bing announced shared AI Training and separate AI Grounding preferences (effective 2027-02-01)

> "Starting February 1, 2027, Microsoft will honor the new preferences as it crawls: AI Training preferences in robots.txt apply to the relevant site or path, while page-level AI Training and AI Grounding preferences apply to individual pages."

Source: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/

<a id="openai-training-signal-2026-10-30"></a>
### 2026-10-30 — OpenAI: OpenAI announced it will honor a shared AI training preference signal in robots.txt (in the coming months)

> "We aim to implement the signal in the coming months, and will share another update with details about our implementation when we do so."

Source: https://openai.com/index/helping-websites-express-ai-training-preferences/

<a id="google-gemininotebook-former-name"></a>
### 2026-08 — Google: Google-GeminiNotebook replaced former agent Google-NotebookLM (supported until August 2026)

> "Former agent (supported until August 2026) Google-NotebookLM"

Source: https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers?hl=en
