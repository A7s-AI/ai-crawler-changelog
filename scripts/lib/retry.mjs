/**
 * Generic HTTP fetch with bounded retries and exponential backoff.
 * Default: 1 initial attempt + 3 retries (4 total attempts).
 */

function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Fetch a URL and return `{ status, ok, text, finalUrl, attempts }`.
 * Retries network errors and non-2xx HTTP responses up to `retries` times.
 * @param {string} url
 * @param {{
 *   headers?: Record<string, string>,
 *   timeoutMs?: number,
 *   retries?: number,
 *   baseDelayMs?: number,
 *   fetchImpl?: typeof fetch,
 *   sleepImpl?: (ms: number) => Promise<void>
 * }} [options]
 */
export async function fetchWithRetry(url, options = {}) {
  const {
    headers = {},
    timeoutMs = 20_000,
    retries = 3,
    baseDelayMs = 1_000,
    fetchImpl = fetch,
    sleepImpl = defaultSleep,
  } = options;

  let lastError = null;
  let lastResponse = null;
  const maxAttempts = Math.max(1, retries + 1);

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetchImpl(url, {
        headers,
        signal: AbortSignal.timeout(timeoutMs),
      });
      const text = await res.text();
      lastResponse = {
        status: res.status,
        ok: res.ok,
        text,
        finalUrl: res.url || url,
        attempts: attempt,
      };
      if (res.ok) return lastResponse;
      lastError = new Error(`HTTP ${res.status}`);
    } catch (err) {
      lastResponse = null;
      lastError = err instanceof Error ? err : new Error(String(err));
    }

    if (attempt < maxAttempts) {
      const delay = baseDelayMs * 2 ** (attempt - 1);
      await sleepImpl(delay);
    }
  }

  if (lastResponse) return lastResponse;
  throw lastError ?? new Error(`Fetch failed for ${url}`);
}
