import test from "node:test";
import assert from "node:assert/strict";
import { normalizeDocText, hashDocText, detectDocChanges } from "../scripts/lib/docs.mjs";

test("normalizeDocText strips scripts, chrome, comments, and collapses whitespace", () => {
  const htmlA = `
    <html>
      <head><script>window.nonce="111"</script><style>body{color:red}</style></head>
      <body>
        <nav>Menu A</nav>
        <main><h1>Crawler Policy</h1><!-- comment --><p>Respects &quot;robots.txt&quot;.</p></main>
        <footer>Copyright 2026</footer>
      </body>
    </html>
  `;
  const htmlB = `
    <html>
      <head><script>window.nonce="222"</script></head>
      <body>
        <nav>Menu B</nav>
        <main><h1>Crawler Policy</h1>   <p>Respects "robots.txt".</p></main>
        <footer>Copyright 2027</footer>
      </body>
    </html>
  `;
  assert.equal(normalizeDocText(htmlA), normalizeDocText(htmlB));
  assert.equal(hashDocText(normalizeDocText(htmlA)), hashDocText(normalizeDocText(htmlB)));
});

test("detectDocChanges omits checked_at churn and keeps stateChanged false when unchanged", () => {
  const docText = "<main><p>Version one documentation text spanning enough characters to trigger main extraction cleanly.</p></main>";
  const base = detectDocChanges(
    {},
    [{ id: "openai", url: "https://developers.openai.com/api/docs/bots", text: docText }],
    "2026-12-23T00:00:00Z"
  );
  assert.equal(base.changes.length, 0);
  assert.equal(base.stateChanged, true);
  assert.equal(base.nextState.openai.checked_at, undefined);
  assert.equal(base.nextState.openai.last_changed_at, "2026-12-23T00:00:00Z");

  const unchanged = detectDocChanges(
    base.nextState,
    [{ id: "openai", url: "https://developers.openai.com/api/docs/bots", text: `  ${docText}  ` }],
    "2026-12-24T00:00:00Z"
  );
  assert.equal(unchanged.changes.length, 0);
  assert.equal(unchanged.stateChanged, false);
  assert.equal(unchanged.nextState.openai.last_changed_at, "2026-12-23T00:00:00Z");

  const changed = detectDocChanges(
    base.nextState,
    [{ id: "openai", url: "https://developers.openai.com/api/docs/bots", text: "<main><p>Version two updated documentation text with new crawler rules.</p></main>" }],
    "2026-12-25T00:00:00Z"
  );
  assert.equal(changed.changes.length, 1);
  assert.equal(changed.stateChanged, true);
  assert.equal(changed.nextState.openai.last_changed_at, "2026-12-25T00:00:00Z");
});
