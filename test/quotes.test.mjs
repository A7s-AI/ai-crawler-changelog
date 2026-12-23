import test from "node:test";
import assert from "node:assert/strict";
import { normalizeForQuoteMatch, pageContainsQuote } from "../scripts/lib/quotes.mjs";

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
