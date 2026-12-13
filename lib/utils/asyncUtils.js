/**
 * @file asyncUtils.js
 * @description Small async helpers for YTD Wrapper. No I/O of its own.
 */

/**
 * Maps over items with at most `limit` concurrent invocations, preserving result
 * order. Used to fetch per-note tasks/content without firing hundreds of host calls
 * at once or paying for fully sequential round-trips.
 * @template T, R
 * @param {T[]} items - Items to process.
 * @param {number} limit - Maximum in-flight invocations (>= 1).
 * @param {(item: T, index: number) => Promise<R>} fn - Async worker.
 * @returns {Promise<R[]>}
 */
export async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const workerCount = Math.max(1, Math.min(limit, items.length));
  const workers = Array.from({ length: workerCount }, async () => {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      results[index] = await fn(items[index], index);
    }
  });
  await Promise.all(workers);
  return results;
}
