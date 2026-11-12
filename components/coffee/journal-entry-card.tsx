import { ChevronRight, RotateCcw } from "lucide-react";
import Link from "next/link";
import type { BrewLog } from "@/lib/domain";
import { formatDuration } from "@/lib/format";

/** Mobile journal card: answers "what did I do last time?" and lets you brew it again. */
export function JournalEntryCard({ log }: { log: BrewLog }) {
  const time = new Date(log.brewedAt).toLocaleTimeString("en", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC"
  });
  return (
    <article className="st-entry">
      <div className="st-entry__top">
        <div className="min-w-0">
          <span className="st-cap">
            {time} · {log.method}
          </span>
          <h3 className="st-entry__title">{log.recipe?.title ?? log.coffee.name}</h3>
          {log.recipe ? (
            <p className="st-entry__sub">
              {log.coffee.name} · {log.coffee.roaster}
            </p>
          ) : null}
        </div>
        {log.rating ? (
          <span className="st-entry__score" aria-label={`Rated ${log.rating} of 5`}>
            {log.rating}
            <small>/5</small>
          </span>
        ) : null}
      </div>
      <dl className="st-entry__specs">
        <div>
          <dt>Dose</dt>
          <dd>{log.doseGrams} g</dd>
        </div>
        <div>
          <dt>Water</dt>
          <dd>{log.waterGrams} g</dd>
        </div>
        {log.grindSetting ? (
          <div>
            <dt>Grind</dt>
            <dd>{log.grindSetting}</dd>
          </div>
        ) : null}
        <div>
          <dt>Time</dt>
          <dd>{formatDuration(log.brewTimeSeconds)}</dd>
        </div>
      </dl>
      {log.tastingNotes ? <p className="st-entry__note">{log.tastingNotes}</p> : null}
      <div className="st-entry__actions">
        {log.recipe ? (
          <Link href={`/brew/${log.recipe.id}`} className="st-btn st-btn--secondary st-btn--sm">
            <RotateCcw size={16} aria-hidden />
            Brew again
          </Link>
        ) : null}
        <Link href={`/brews/${log.id}`} className="st-btn st-btn--ghost st-btn--sm">
          Details
          <ChevronRight size={16} aria-hidden />
        </Link>
      </div>
    </article>
  );
}
