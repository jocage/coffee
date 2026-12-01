"use client";

import Link from "next/link";
import { Droplet } from "lucide-react";
import { useEffect, useState } from "react";
import { formatDuration } from "@/lib/format";
import { BREW_TIMER_PREFIX, readActiveBrew, type ActiveBrew } from "@/modules/brews/active-brew";

/**
 * The raised centre tab. With no brew in progress it opens the recipe picker;
 * while a pour is running or paused it shows the elapsed time and returns to it.
 */
export function BrewTab() {
  const [brew, setBrew] = useState<ActiveBrew | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const read = () => {
      try {
        setBrew(readActiveBrew(localStorage, Date.now()));
      } catch {
        setBrew(null);
      }
      setNow(Date.now());
    };
    const timeout = setTimeout(read, 0);
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key.startsWith(BREW_TIMER_PREFIX)) read();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", read);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", read);
    };
  }, []);

  useEffect(() => {
    if (!brew?.running) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [brew?.running]);

  if (!brew) {
    return (
      <Link href="/brews/new" className="st-tab st-tab--brew" aria-label="Start a brew">
        <Droplet size={24} strokeWidth={1.8} aria-hidden />
      </Link>
    );
  }
  const elapsed = Math.floor(
    brew.baseElapsed + (brew.running && brew.startedAt ? (now - brew.startedAt) / 1000 : 0)
  );
  const time = formatDuration(brew.total ? Math.min(brew.total, elapsed) : elapsed);
  return (
    <Link
      href={`/brew/${brew.recipeId}`}
      className="st-tab st-tab--brew"
      data-live={brew.running ? "running" : "paused"}
      aria-label={`Return to brew, ${brew.running ? "running" : "paused"} at ${time}`}
    >
      <span className="st-num">{time}</span>
    </Link>
  );
}
