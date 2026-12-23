import test from "node:test";
import assert from "node:assert/strict";
import { validateFeedResponse } from "../scripts/lib/validate.mjs";

test("validateFeedResponse accepts valid JSON with normal prefix count", () => {
  const rawText = JSON.stringify({
    creationTime: "2026-12-01T00:00:00Z",
    prefixes: [
      { ipv4Prefix: "192.0.2.0/24" },
      { ipv4Prefix: "198.51.100.0/24" },
      { ipv4Prefix: "203.0.113.0/24" },
    ],
  });
  const res = validateFeedResponse({
    feedId: "test-feed",
    rawText,
    httpStatus: 200,
    previousPrefixes: ["192.0.2.0/24", "198.51.100.0/24", "203.0.113.0/24", "192.0.4.0/24"],
  });
  assert.equal(res.ok, true);
  assert.equal(res.creationTime, "2026-12-01T00:00:00Z");
  assert.equal(res.prefixes.length, 3);
});

test("validateFeedResponse rejects >50% prefix drop", () => {
  const prev = Array.from({ length: 10 }, (_, i) => `192.0.${i}.0/24`);
  const next = JSON.stringify({
    prefixes: prev.slice(0, 4).map((ipv4Prefix) => ({ ipv4Prefix })),
  });
  const res = validateFeedResponse({
    feedId: "drop-feed",
    rawText: next,
    httpStatus: 200,
    previousPrefixes: prev,
  });
  assert.equal(res.ok, false);
  assert.match(res.reason, /dropped from 10 to 4/);
});

test("validateFeedResponse allows exact 50% retention", () => {
  const prev = Array.from({ length: 10 }, (_, i) => `192.0.${i}.0/24`);
  const next = JSON.stringify({
    prefixes: prev.slice(0, 5).map((ipv4Prefix) => ({ ipv4Prefix })),
  });
  const res = validateFeedResponse({
    feedId: "edge-feed",
    rawText: next,
    httpStatus: 200,
    previousPrefixes: prev,
  });
  assert.equal(res.ok, true);
});

test("validateFeedResponse rejects empty body, bad JSON, empty prefix list, and non-200 HTTP", () => {
  assert.equal(
    validateFeedResponse({ feedId: "empty", rawText: "   ", httpStatus: 200 }).ok,
    false
  );
  assert.equal(
    validateFeedResponse({ feedId: "bad-json", rawText: "{oops", httpStatus: 200 }).ok,
    false
  );
  assert.equal(
    validateFeedResponse({ feedId: "empty-list", rawText: '{"prefixes":[]}', httpStatus: 200 }).ok,
    false
  );
  assert.equal(
    validateFeedResponse({ feedId: "http-err", rawText: '{"prefixes":["192.0.2.0/24"]}', httpStatus: 503 }).ok,
    false
  );
  assert.equal(
    validateFeedResponse({ feedId: "bad-cidr", rawText: '{"prefixes":["999.0.0.0/24"]}', httpStatus: 200 }).ok,
    false
  );
});
