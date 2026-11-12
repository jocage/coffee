import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Plus } from "lucide-react";
import { JournalEntryCard } from "@/components/coffee/journal-entry-card";
import { Tabs } from "@/components/ui/tabs";
import { getBrewLogs } from "@/lib/data/queries";
import { formatDuration } from "@/lib/format";

export default async function BrewLogsPage({
  searchParams
}: {
  searchParams: Promise<{ entry?: string; method?: string; saved?: string }>;
}) {
  const params = await searchParams;
  const all = await getBrewLogs();
  const logs = params.method ? all.filter((log) => log.method === params.method) : all;
  const selected = logs.find((log) => log.id === params.entry) ?? logs[0];
  const methods = [...new Set(all.map((log) => log.method))];
  const days = new Map<string, typeof logs>();
  for (const log of logs) {
    const day = new Date(log.brewedAt).toLocaleDateString("en", {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: "UTC"
    });
    days.set(day, [...(days.get(day) ?? []), log]);
  }
  return (
    <div className="mx-auto max-w-7xl">
      {params.saved ? (
        <div className="st-toast st-toast--float" role="status">
          <Check size={18} aria-hidden />
          Saved to journal
        </div>
      ) : null}
      <div className="st-page-head">
        <div>
          <h1 className="page-title">Brew Journal</h1>
          <p className="page-subtitle hidden text-sm md:block">
            A record of your coffees, recipes and progress.
          </p>
        </div>
        <Link
          href="/brews/new"
          className="st-head-action st-head-action--primary"
          aria-label="Log a brew"
        >
          <Plus size={16} aria-hidden />
          <span>Log a brew</span>
        </Link>
      </div>
      <Tabs
        className="journal-tabs mb-7"
        tabs={[
          { value: "all", label: "All brewers", active: !params.method, href: "/brews" },
          ...methods.map((method) => ({
            value: method,
            label: method,
            active: params.method === method,
            href: `/brews?method=${encodeURIComponent(method)}`
          }))
        ]}
      />
      {!selected ? (
        <p className="py-12 text-sm text-[var(--text-muted)]">
          Your journal starts with a good cup.{" "}
          <Link href="/recipes" className="text-[var(--accent)]">
            Find a recipe →
          </Link>
        </p>
      ) : (
        <>
          <div className="journal-cards">
            {[...days].map(([day, entries]) => (
              <section key={day} aria-label={day}>
                <h2 className="st-cap st-day">{day}</h2>
                <div className="grid gap-3">
                  {entries.map((log) => (
                    <JournalEntryCard key={log.id} log={log} />
                  ))}
                </div>
              </section>
            ))}
          </div>
          <div className="journal-layout">
            <div className="journal-list stagger">
              {logs.map((log) => (
                <Link
                  key={log.id}
                  href={`/brews?${new URLSearchParams({ entry: log.id, ...(params.method ? { method: params.method } : {}) })}`}
                  className="journal-entry"
                  aria-current={log.id === selected.id ? "true" : undefined}
                >
                  <div className="journal-entry-photo">
                    <Image src={log.photos[0]} alt="" fill sizes="54px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2>{log.coffee.name}</h2>
                    <p className="mt-1 text-[10px] text-[var(--text-muted)]">
                      {log.coffee.origin} · {log.coffee.process}
                    </p>
                  </div>
                  <div className="text-right text-[10px] leading-5 text-[var(--text-muted)]">
                    <p>
                      {new Date(log.brewedAt).toLocaleDateString("en", {
                        month: "short",
                        day: "numeric",
                        timeZone: "UTC"
                      })}
                    </p>
                    <p>{log.method}</p>
                  </div>
                </Link>
              ))}
            </div>
            <section className="journal-detail page-transition" key={selected.id}>
              <div className="journal-detail-image">
                <Image
                  src={selected.photos[0]}
                  alt={selected.coffee.name}
                  fill
                  priority
                  sizes="(max-width:767px) 90vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="mt-6 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {new Date(selected.brewedAt).toLocaleDateString("en", {
                      dateStyle: "medium",
                      timeZone: "UTC"
                    })}
                  </p>
                  <h2 className="mt-2 text-3xl font-semibold">{selected.coffee.name}</h2>
                  <p className="mt-2 text-sm text-[var(--text-muted)]">
                    {selected.coffee.origin} · {selected.coffee.process}
                  </p>
                </div>
                <p className="text-xl font-semibold">
                  {selected.rating}
                  <span className="text-xs text-[var(--text-muted)]"> / 5</span>
                </p>
              </div>
              <dl className="journal-metrics">
                {[
                  ["Brewer", selected.method],
                  ["Dose / Water", `${selected.doseGrams} g / ${selected.waterGrams} g`],
                  ["Grind setting", selected.grindSetting || "—"],
                  ["Temperature", `${selected.temperatureCelsius} °C`],
                  ["Total time", formatDuration(selected.brewTimeSeconds)],
                  ["Coffee", selected.coffee.roaster]
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="border-t border-[var(--border)] pt-5">
                <h3 className="text-sm font-semibold">Tasting notes</h3>
                <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">
                  {selected.tastingNotes || "No notes for this cup yet."}
                </p>
                <Link
                  href={`/brews/${selected.id}`}
                  className="mt-6 inline-flex items-center gap-2 text-xs text-[var(--accent)]"
                >
                  Open journal entry
                  <ArrowRight size={14} aria-hidden />
                </Link>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
