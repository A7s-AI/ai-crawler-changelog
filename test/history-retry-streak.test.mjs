import test from "node:test";
import assert from "node:assert/strict";
import { appendIncrementalSnapshot, reconstructLatestPrefixes } from "../scripts/lib/history.mjs";
import { fetchWithRetry } from "../scripts/lib/retry.mjs";
import { recordFailure, recordSuccess } from "../scripts/lib/streak.mjs";

test("incremental history stores full prefixes only on baseline and reconstructs accurately", () => {
  const step1 = appendIncrementalSnapshot([], {
    dateStr: "2026-12-01",
    timestampIso: "2026-12-01T00:00:00Z",
    creationTime: null,
    prefixes: ["192.0.2.0/24", "198.51.100.0/24"],
    summary: { prefix_count: 2, ip_count: 512, ipv4_prefix_count: 2, ipv6_prefix_count: 0, ipv6_count: "0" },
  });
  assert.equal(step1.changed, true);
  assert.equal(step1.eventType, "baseline");
  assert.ok(Array.isArray(step1.nextRecords[0].prefixes));

  const same = appendIncrementalSnapshot(step1.nextRecords, {
    dateStr: "2026-12-02",
    timestampIso: "2026-12-02T00:00:00Z",
    creationTime: null,
    prefixes: ["192.0.2.0/24", "198.51.100.0/24"],
    summary: { prefix_count: 2, ip_count: 512, ipv4_prefix_count: 2, ipv6_prefix_count: 0, ipv6_count: "0" },
  });
  assert.equal(same.changed, false);

  const step2 = appendIncrementalSnapshot(step1.nextRecords, {
    dateStr: "2026-12-03",
    timestampIso: "2026-12-03T00:00:00Z",
    creationTime: null,
    prefixes: ["198.51.100.0/24", "203.0.113.0/24"],
    summary: { prefix_count: 2, ip_count: 512, ipv4_prefix_count: 2, ipv6_prefix_count: 0, ipv6_count: "0" },
  });
  assert.equal(step2.changed, true);
  assert.equal(step2.eventType, "update");
  assert.equal(step2.nextRecords[1].prefixes, undefined);
  assert.deepEqual(step2.nextRecords[1].added, ["203.0.113.0/24"]);
  assert.deepEqual(step2.nextRecords[1].removed, ["192.0.2.0/24"]);
  assert.deepEqual(reconstructLatestPrefixes(step2.nextRecords), [
    "198.51.100.0/24",
    "203.0.113.0/24",
  ]);
});

test("fetchWithRetry retries 3 times and succeeds on final attempt", async () => {
  let calls = 0;
  const delays = [];
  const res = await fetchWithRetry("https://example.com/feed.json", {
    retries: 3,
    baseDelayMs: 10,
    sleepImpl: async (ms) => { delays.push(ms); },
    fetchImpl: async () => {
      calls += 1;
      if (calls < 4) {
        return { ok: false, status: 522, url: "https://example.com/feed.json", text: async () => "timeout" };
      }
      return { ok: true, status: 200, url: "https://example.com/feed.json", text: async () => '{"ok":true}' };
    },
  });
  assert.equal(calls, 4);
  assert.equal(res.ok, true);
  assert.equal(res.status, 200);
  assert.deepEqual(delays, [10, 20, 40]);
});

test("fetchWithRetry returns last failed HTTP response after exhausting 3 retries", async () => {
  let calls = 0;
  const res = await fetchWithRetry("https://example.com/bad.json", {
    retries: 3,
    baseDelayMs: 1,
    sleepImpl: async () => {},
    fetchImpl: async () => {
      calls += 1;
      return { ok: false, status: 500, url: "https://example.com/bad.json", text: async () => "err" };
    },
  });
  assert.equal(calls, 4);
  assert.equal(res.ok, false);
  assert.equal(res.status, 500);
});

test("failure streak alerts only on 3 consecutive days, deduplicates same day, and resets on success", () => {
  const state = {};
  const d1 = recordFailure(state, "feed:bing", "2026-12-01", "HTTP 522");
  assert.deepEqual(d1, { count: 1, shouldAlert: false });

  // Second run on the same day must NOT increment streak.
  const d1Again = recordFailure(state, "feed:bing", "2026-12-01", "HTTP 522 retry");
  assert.deepEqual(d1Again, { count: 1, shouldAlert: false });

  const d2 = recordFailure(state, "feed:bing", "2026-12-02", "HTTP 522");
  assert.deepEqual(d2, { count: 2, shouldAlert: false });

  const d3 = recordFailure(state, "feed:bing", "2026-12-03", "HTTP 522");
  assert.deepEqual(d3, { count: 3, shouldAlert: true });

  recordSuccess(state, "feed:bing");
  assert.equal(state["feed:bing"], undefined);

  const afterReset = recordFailure(state, "feed:bing", "2026-12-04", "HTTP 522");
  assert.deepEqual(afterReset, { count: 1, shouldAlert: false });
});
