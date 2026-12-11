import { insertOrder, type CrmOrder, type SavedOrder } from "./db";

/** Attempts at the DB insert and the pause before each (the DB server's logins are slow and flaky). */
export const RETRY_DELAYS_MS = [0, 5_000, 10_000];
/** How long the customer waits for their order ID before we confirm without it and finish in the background. */
export const CUSTOMER_WAIT_MS = 25_000;

/**
 * Inserts the order, retrying on failure. Resolves to the saved order, or null when
 * every attempt failed (onGiveUp is then called so the order can be recovered by hand).
 */
export async function saveOrderWithRetry(
  order: CrmOrder,
  onGiveUp: (order: CrmOrder, err: unknown) => Promise<void> | void,
): Promise<SavedOrder | null> {
  let lastErr: unknown;
  for (const delay of RETRY_DELAYS_MS) {
    if (delay) await new Promise((r) => setTimeout(r, delay));
    try {
      return await insertOrder(order);
    } catch (err) {
      lastErr = err;
      console.error(`[orders] insert failed for ${order.phone}:`, err instanceof Error ? err.message : err);
    }
  }
  // The full order goes into the log line itself: on Vercel the file fallback below cannot write
  // (read-only disk), so Vercel → Logs is where an unsaved order can be recovered from.
  console.error(
    `[orders] ORDER NOT SAVED TO DB for ${order.phone}: ${lastErr instanceof Error ? lastErr.message : String(lastErr)} | order=${JSON.stringify(order)}`,
  );
  try {
    await onGiveUp(order, lastErr);
  } catch (err) {
    console.error("[orders] fallback log failed:", err);
  }
  return null;
}

/** Waits for `promise` up to `ms`; resolves to "pending" if it takes longer (the promise keeps running). */
export async function waitAtMost<T>(promise: Promise<T>, ms: number): Promise<T | "pending"> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<"pending">((r) => {
    timer = setTimeout(() => r("pending"), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
