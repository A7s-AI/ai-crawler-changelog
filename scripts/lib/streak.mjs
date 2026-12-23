/**
 * Consecutive-day failure streak tracking.
 * Alerts only after a feed or documentation page fails for 3 consecutive days.
 * Resets to 0 immediately when a check succeeds.
 */

export const DEFAULT_ALERT_THRESHOLD = 3;

/**
 * Record a failure for `key` on `dateStr` (`YYYY-MM-DD`).
 * Repeated runs on the exact same UTC date update `last_reason` without inflating the day streak.
 * @param {Record<string, { count: number, last_failed_date: string, last_reason: string }>} state
 * @param {string} key
 * @param {string} dateStr
 * @param {string} reason
 * @param {number} [threshold]
 */
export function recordFailure(state, key, dateStr, reason, threshold = DEFAULT_ALERT_THRESHOLD) {
  const prev = state[key];
  let count;
  if (!prev) {
    count = 1;
  } else if (prev.last_failed_date === dateStr) {
    count = prev.count;
  } else {
    count = prev.count + 1;
  }
  state[key] = {
    count,
    last_failed_date: dateStr,
    last_reason: reason,
  };
  return {
    count,
    shouldAlert: count >= threshold,
  };
}

/**
 * Clear failure streak for `key` on success.
 * @param {Record<string, any>} state
 * @param {string} key
 */
export function recordSuccess(state, key) {
  delete state[key];
}
