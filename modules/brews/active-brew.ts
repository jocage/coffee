/** Storage key prefix shared with LiveBrewMode (kept so in-progress brews survive redesigns). */
export const BREW_TIMER_PREFIX = "coffee-journey:brew-timer:";

export type ActiveBrew = {
  recipeId: string;
  baseElapsed: number;
  startedAt: number | null;
  running: boolean;
  total?: number;
};

type StorageLike = Pick<Storage, "length" | "key" | "getItem">;

/**
 * Finds the brew the user is in the middle of: running first, else the most recently
 * paused one. Finished brews (elapsed ≥ total) and malformed entries are ignored.
 */
export function readActiveBrew(storage: StorageLike, now: number): ActiveBrew | null {
  let best: (ActiveBrew & { touched: number }) | null = null;
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (!key?.startsWith(BREW_TIMER_PREFIX)) continue;
    let parsed: unknown;
    try {
      parsed = JSON.parse(storage.getItem(key) ?? "");
    } catch {
      continue;
    }
    if (!parsed || typeof parsed !== "object") continue;
    const entry = parsed as Partial<ActiveBrew> & { pausedAt?: unknown };
    if (
      typeof entry.baseElapsed !== "number" ||
      !Number.isFinite(entry.baseElapsed) ||
      typeof entry.running !== "boolean" ||
      (entry.startedAt !== null &&
        (typeof entry.startedAt !== "number" || !Number.isFinite(entry.startedAt)))
    )
      continue;
    const startedAt = entry.startedAt ?? null;
    const elapsed = entry.baseElapsed + (entry.running && startedAt ? (now - startedAt) / 1000 : 0);
    const total =
      typeof entry.total === "number" && Number.isFinite(entry.total) && entry.total > 0
        ? entry.total
        : undefined;
    if (total !== undefined && elapsed >= total) continue;
    if (!entry.running && entry.baseElapsed <= 0) continue;
    const touched =
      (entry.running ? 1e15 : 0) +
      (startedAt ?? (typeof entry.pausedAt === "number" ? entry.pausedAt : 0));
    if (!best || touched > best.touched) {
      best = {
        recipeId: key.slice(BREW_TIMER_PREFIX.length),
        baseElapsed: entry.baseElapsed,
        startedAt,
        running: entry.running,
        total,
        touched
      };
    }
  }
  if (!best) return null;
  const { touched: _touched, ...brew } = best;
  void _touched;
  return brew;
}
