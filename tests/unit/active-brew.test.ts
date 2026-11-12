import { describe, expect, it } from "vitest";
import { BREW_TIMER_PREFIX, readActiveBrew } from "@/modules/brews/active-brew";

function storage(entries: Record<string, string>) {
  const keys = Object.keys(entries);
  return {
    length: keys.length,
    key: (index: number) => keys[index] ?? null,
    getItem: (key: string) => entries[key] ?? null
  };
}

describe("readActiveBrew", () => {
  const now = 1_000_000;

  it("returns null when nothing is stored", () => {
    expect(readActiveBrew(storage({ other: "1" }), now)).toBeNull();
  });

  it("finds a running brew and keeps its recipe id", () => {
    const brew = readActiveBrew(
      storage({
        [`${BREW_TIMER_PREFIX}recipe_a`]: JSON.stringify({
          baseElapsed: 10,
          startedAt: now - 5000,
          running: true,
          total: 180
        })
      }),
      now
    );
    expect(brew).toMatchObject({ recipeId: "recipe_a", running: true, total: 180 });
  });

  it("prefers a running brew over a paused one", () => {
    const brew = readActiveBrew(
      storage({
        [`${BREW_TIMER_PREFIX}paused`]: JSON.stringify({
          baseElapsed: 40,
          startedAt: null,
          running: false,
          pausedAt: now
        }),
        [`${BREW_TIMER_PREFIX}running`]: JSON.stringify({
          baseElapsed: 0,
          startedAt: now - 1000,
          running: true
        })
      }),
      now
    );
    expect(brew?.recipeId).toBe("running");
  });

  it("ignores finished, unstarted and malformed entries", () => {
    expect(
      readActiveBrew(
        storage({
          [`${BREW_TIMER_PREFIX}done`]: JSON.stringify({
            baseElapsed: 200,
            startedAt: null,
            running: false,
            total: 180
          }),
          [`${BREW_TIMER_PREFIX}fresh`]: JSON.stringify({
            baseElapsed: 0,
            startedAt: null,
            running: false
          }),
          [`${BREW_TIMER_PREFIX}bad`]: "{not json",
          [`${BREW_TIMER_PREFIX}wrong`]: JSON.stringify({ baseElapsed: "1" })
        }),
        now
      )
    ).toBeNull();
  });
});
