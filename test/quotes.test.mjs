import test from "node:test";
import assert from "node:assert/strict";
import { normalizeForQuoteMatch, pageContainsQuote } from "../scripts/lib/quotes.mjs";
import { collectChecks, countManualBrowserQuotes } from "../scripts/verify-quotes.mjs";

test("normalizeForQuoteMatch normalizes smart quotes, HTML entities, invisible chars, and whitespace", () => {
  const raw = "Anthropic&#8217;s\u200B Bots\n  respect &ldquo;do not crawl&rdquo; signals.";
  assert.equal(
    normalizeForQuoteMatch(raw),
    "Anthropic's Bots respect \"do not crawl\" signals."
  );
});

test("pageContainsQuote accepts formatted verbatim quote and rejects altered wording", () => {
  const html = `
    <html><body>
      <p>Anthropic’s Bots respect “do not crawl” signals by honoring industry standard directives in <code>robots.txt</code>.</p>
    </body></html>
  `;
  assert.equal(
    pageContainsQuote(html, "Anthropic's Bots respect \"do not crawl\" signals by honoring industry standard directives in robots.txt."),
    true
  );
  assert.equal(
    pageContainsQuote(html, "Anthropic's Bots ignore \"do not crawl\" signals in robots.txt."),
    false
  );
});

test("collectChecks includes automated quotes and skips manual_browser_verified quotes", () => {
  const signalDoc = {
    draft: { id: "draft-00", quotes: [{ label: "d", quote: "q3", source_url: "https://example.com/3" }] },
    vendors: [
      {
        id: "microsoft-bing",
        quotes: [
          { label: "auto", quote: "q4", source_url: "https://example.com/4" },
          {
            label: "faq",
            quote: "q_manual",
            source_url: "https://www.bing.com/webmasters/help/new-ai-preferences-2t1cc16d",
            manual_browser_verified: true,
            verified_date: "2026-12-24",
          },
        ],
      },
    ],
    microsoft_legacy_timeline: [{ id: "t1", quote: "q5", source_url: "https://example.com/5" }],
  };
  const checks = collectChecks(
    { bots: [{ name: "GPTBot", robots_quote: "q1", robots_source_url: "https://example.com/1" }] },
    { notes: [{ id: "n1", quote: "q2", source_url: "https://example.com/2" }] },
    signalDoc
  );
  assert.equal(checks.length, 5);
  assert.deepEqual(
    checks.map((c) => c.quote),
    ["q1", "q2", "q3", "q4", "q5"]
  );
  assert.equal(countManualBrowserQuotes(signalDoc), 1);
});
