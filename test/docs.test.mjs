import test from "node:test";
import assert from "node:assert/strict";
import { collectWatchedDocs, normalizeDocText, normalizeJsonFields, hashDocText, detectDocChanges } from "../scripts/lib/docs.mjs";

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

test("normalizeDocText preserves <aside> callouts inside <main>/<article> while stripping standalone sidebars", () => {
  const docV1 = `
    <html><body>
      <main>
        <h1>Overview of Google-Extended</h1>
        <p>${"Filler body text describing Google-Extended token behavior. ".repeat(5)}</p>
        <aside class="note">Google intends to support __usage_ai-training in early 2027.</aside>
      </main>
    </body></html>
  `;
  const docV2 = docV1.replace("in early 2027", "now");
  assert.match(normalizeDocText(docV1), /in early 2027/);
  assert.notEqual(hashDocText(normalizeDocText(docV1)), hashDocText(normalizeDocText(docV2)));

  const noMain = `<html><body><p>Body text</p><aside>Sidebar ad</aside></body></html>`;
  assert.doesNotMatch(normalizeDocText(noMain), /Sidebar ad/);
});

test("collectWatchedDocs merges bots and watched-docs without duplicating URLs or IDs", () => {
  const botsDoc = {
    bots: [
      {
        docs_id: "anthropic-crawlers",
        docs_url: "https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler",
      },
    ],
  };
  const watchedDocsDoc = {
    docs: [
      {
        id: "anthropic-duplicate",
        url: "https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler",
      },
      {
        id: "bing-ai-preferences-faq",
        url: "https://www.bing.com/webmasters/help/new-ai-preferences-2t1cc16d",
        spa_shell_tolerant: true,
        min_content_length: 200,
      },
    ],
  };
  const docs = collectWatchedDocs(botsDoc, watchedDocsDoc);
  assert.equal(docs.length, 2);
  assert.deepEqual(
    docs.map((d) => d.id),
    ["anthropic-crawlers", "bing-ai-preferences-faq"]
  );
  assert.equal(docs[1].spa_shell_tolerant, true);
  assert.equal(docs[1].min_content_length, 200);
});

test("detectDocChanges tolerates SPA shell responses cleanly and alerts once real body appears", () => {
  const spaHtml = "<html><head><title>Bing Webmaster Tools - Help Documentation</title></head><body><div id='root'></div><script>var x=1;</script></body></html>";
  const url = "https://www.bing.com/webmasters/help/new-ai-preferences-2t1cc16d";

  const init = detectDocChanges(
    {},
    [{ id: "bing-faq", url, text: spaHtml, spa_shell_tolerant: true, min_content_length: 200 }],
    "2026-12-24T00:00:00Z"
  );
  assert.equal(init.changes.length, 0);
  assert.equal(init.skipped.length, 1);
  assert.equal(init.stateChanged, true);
  assert.equal(init.nextState["bing-faq"].status, "spa_shell_unreadable");
  assert.equal(init.nextState["bing-faq"].sha256, null);

  // Subsequent SPA-shell check produces zero diff and zero alerts.
  const repeat = detectDocChanges(
    init.nextState,
    [{ id: "bing-faq", url, text: spaHtml, spa_shell_tolerant: true, min_content_length: 200 }],
    "2026-12-25T00:00:00Z"
  );
  assert.equal(repeat.changes.length, 0);
  assert.equal(repeat.skipped.length, 1);
  assert.equal(repeat.stateChanged, false);

  // Once the page serves real readable content, detectDocChanges records the hash and flags a change.
  const realHtml = `<main><h1>Bing AI Preferences FAQ</h1><p>${"Detailed FAQ explanation about __usage_ai-training and ai-grounding headers. ".repeat(6)}</p></main>`;
  const recovered = detectDocChanges(
    repeat.nextState,
    [{ id: "bing-faq", url, text: realHtml, spa_shell_tolerant: true, min_content_length: 200 }],
    "2026-12-26T00:00:00Z"
  );
  assert.equal(recovered.changes.length, 1);
  assert.equal(recovered.skipped.length, 0);
  assert.equal(recovered.stateChanged, true);
  assert.equal(recovered.nextState["bing-faq"].status, undefined);
  assert.ok(recovered.nextState["bing-faq"].sha256);

  // If a later run temporarily drops back to an SPA shell, keep the last known good hash without false churn.
  const transientShell = detectDocChanges(
    recovered.nextState,
    [{ id: "bing-faq", url, text: spaHtml, spa_shell_tolerant: true, min_content_length: 200 }],
    "2026-12-27T00:00:00Z"
  );
  assert.equal(transientShell.changes.length, 0);
  assert.equal(transientShell.skipped.length, 1);
  assert.equal(transientShell.stateChanged, false);
  assert.equal(transientShell.nextState["bing-faq"].sha256, recovered.nextState["bing-faq"].sha256);
});

test("detectDocChanges tracks Datatracker JSON fields (rev, expires, states) and alerts when rev changes from 01 to 02 while ignoring unrelated fields", () => {
  const url = "https://datatracker.ietf.org/api/v1/doc/document/draft-kelley-aipref-training-preference-signal/?format=json";
  const fields = ["rev", "expires", "states"];
  const rev01 = JSON.stringify({
    name: "draft-kelley-aipref-training-preference-signal",
    rev: "01",
    expires: "2027-05-20T15:09:06Z",
    states: ["/api/v1/doc/state/150/", "/api/v1/doc/state/1/"],
    time: "2026-11-16T15:09:06Z",
    pages: 10,
  });
  const rev01UnrelatedChange = JSON.stringify({
    name: "draft-kelley-aipref-training-preference-signal",
    rev: "01",
    expires: "2027-05-20T15:09:06Z",
    states: ["/api/v1/doc/state/1/", "/api/v1/doc/state/150/"],
    time: "2026-12-24T00:00:00Z",
    pages: 11,
    abstract: "Unrelated metadata churn",
  });
  const rev02 = JSON.stringify({
    name: "draft-kelley-aipref-training-preference-signal",
    rev: "02",
    expires: "2027-05-20T15:09:06Z",
    states: ["/api/v1/doc/state/1/", "/api/v1/doc/state/150/"],
    time: "2026-12-25T00:00:00Z",
  });

  assert.equal(normalizeJsonFields(rev01, fields), normalizeJsonFields(rev01UnrelatedChange, fields));

  const base = detectDocChanges(
    {},
    [{ id: "ietf-aipref-training-signal-draft", url, text: rev01, json_fields: fields }],
    "2026-12-24T00:00:00Z"
  );
  assert.equal(base.changes.length, 0);
  assert.equal(base.stateChanged, true);

  // Changing unrelated metadata or array ordering must not emit doc_changes.
  const unchanged = detectDocChanges(
    base.nextState,
    [{ id: "ietf-aipref-training-signal-draft", url, text: rev01UnrelatedChange, json_fields: fields }],
    "2026-12-25T00:00:00Z"
  );
  assert.equal(unchanged.changes.length, 0);
  assert.equal(unchanged.stateChanged, false);

  // Updating rev from "01" to "02" must trigger a change alert.
  const bumped = detectDocChanges(
    base.nextState,
    [{ id: "ietf-aipref-training-signal-draft", url, text: rev02, json_fields: fields }],
    "2026-12-26T00:00:00Z"
  );
  assert.equal(bumped.changes.length, 1);
  assert.equal(bumped.stateChanged, true);
  assert.equal(bumped.changes[0].id, "ietf-aipref-training-signal-draft");
});
