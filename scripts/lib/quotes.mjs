/**
 * Quote normalization & verbatim verification helpers for vendor documentation pages.
 */

const NAMED_ENTITIES = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
  "&rsquo;": "'",
  "&lsquo;": "'",
  "&rdquo;": '"',
  "&ldquo;": '"',
  "&ndash;": "-",
  "&mdash;": "-",
  "&hellip;": "...",
};

function decodeHtmlEntities(text) {
  return text
    .replace(/&(?:nbsp|amp|lt|gt|quot|apos|rsquo|lsquo|rdquo|ldquo|ndash|mdash|hellip);/gi, (m) => NAMED_ENTITIES[m.toLowerCase()] ?? m)
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));
}

/**
 * Normalize typography, invisible characters, HTML entities, and whitespace
 * so verbatim quote checks tolerate smart vs straight quotes and formatting line breaks
 * while rejecting any wording change.
 * @param {string} text
 * @returns {string}
 */
export function normalizeForQuoteMatch(text) {
  if (typeof text !== "string") return "";
  return decodeHtmlEntities(text)
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD]/g, "")
    .replace(/[\u00A0\u202F\u2007]/g, " ")
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Convert HTML or Markdown source page into normalized plain text for quote matching.
 * Strips inline tags without inserting artificial spaces before punctuation, while
 * separating block-level tags with spaces so words never glue together.
 * @param {string} rawPage
 * @returns {string}
 */
export function extractPagePlainText(rawPage) {
  if (typeof rawPage !== "string") return "";
  const stripped = rawPage
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|template)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/?(?:a|abbr|b|cite|code|em|i|kbd|mark|q|s|small|span|strong|sub|sup|time|u|var)\b[^>]*>/gi, "")
    .replace(/<[^>]+>/g, " ");
  return normalizeForQuoteMatch(stripped);
}

/**
 * Check whether `quote` appears verbatim (after whitespace/quote normalization) in `rawPage`.
 * @param {string} rawPage
 * @param {string} quote
 * @returns {boolean}
 */
export function pageContainsQuote(rawPage, quote) {
  const normQuote = normalizeForQuoteMatch(quote);
  if (!normQuote) return false;
  const normPage = extractPagePlainText(rawPage);
  return normPage.includes(normQuote);
}
