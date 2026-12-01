"use client";

import { Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import type { BrewMethod, GearItem, RecipeServingStyle, Visibility } from "@/lib/domain";

type SetupFilter = "all" | "compatible";

type FilterValues = {
  q?: string;
  view: "mine" | "saved";
  visibility: Visibility | "all";
  method: BrewMethod | "all";
  servingStyle?: RecipeServingStyle;
  dripperId: string;
  grinderId: string;
  filterId: string;
  setup: SetupFilter;
};

type FilterKey = keyof FilterValues;

const defaults: FilterValues = {
  q: "",
  view: "mine",
  visibility: "all",
  method: "all",
  servingStyle: undefined,
  dripperId: "",
  grinderId: "",
  filterId: "",
  setup: "all"
};

export function recipesHref(values: FilterValues) {
  const params = new URLSearchParams();
  if (values.q?.trim()) params.set("q", values.q.trim());
  if (values.view === "saved") params.set("view", "saved");
  if (values.visibility !== "all") params.set("visibility", values.visibility);
  if (values.method !== "all") params.set("method", values.method);
  if (values.servingStyle) params.set("serve", values.servingStyle);
  if (values.dripperId) params.set("dripperId", values.dripperId);
  if (values.grinderId) params.set("grinderId", values.grinderId);
  if (values.filterId) params.set("filterId", values.filterId);
  if (values.setup !== "all") params.set("setup", values.setup);
  return params.size > 0 ? `/recipes?${params.toString()}` : "/recipes";
}

export function RecipeFiltersForm({
  values,
  resultCount,
  visibilityOptions,
  methodOptions,
  drippers,
  grinders,
  filters
}: {
  values: FilterValues;
  resultCount: number;
  visibilityOptions: Array<{ value: Visibility | "all"; label: string }>;
  methodOptions: Array<{ value: BrewMethod | "all"; label: string }>;
  drippers: GearItem[];
  grinders: GearItem[];
  filters: GearItem[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(values.q ?? "");
  const sheet = useRef<HTMLDialogElement>(null);
  const sheetTrigger = useRef<HTMLButtonElement>(null);

  function apply(next: Partial<FilterValues>) {
    const href = recipesHref({ ...values, q: query, ...next });
    startTransition(() => router.replace(href, { scroll: false }));
  }

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === (values.q ?? "")) return;
    const timeout = window.setTimeout(() => {
      const href = recipesHref({ ...values, q: trimmed });
      startTransition(() => router.replace(href, { scroll: false }));
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [query, values, router]);

  const toggle = <K extends FilterKey>(key: K, on: FilterValues[K]) =>
    apply({ [key]: values[key] === on ? defaults[key] : on } as Partial<FilterValues>);

  const activeCount = [
    values.view === "saved",
    values.visibility !== "all",
    values.method !== "all",
    Boolean(values.servingStyle),
    Boolean(values.dripperId),
    Boolean(values.grinderId),
    Boolean(values.filterId),
    values.setup !== "all"
  ].filter(Boolean).length;
  const methods = methodOptions.filter((option) => option.value !== "all");
  const noun = resultCount === 1 ? "recipe" : "recipes";

  return (
    <div className="st-finder">
      <div className="st-search">
        <Search size={20} strokeWidth={1.7} aria-hidden />
        <input
          type="search"
          value={query}
          placeholder="Recipe, author, brewer…"
          aria-label="Search recipes"
          enterKeyHint="search"
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              apply({ q: query.trim() });
              event.currentTarget.blur();
            }
          }}
        />
        {query ? (
          <button
            type="button"
            className="st-search__clear"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              apply({ q: "" });
            }}
          >
            <X size={18} aria-hidden />
          </button>
        ) : null}
        <button
          ref={sheetTrigger}
          type="button"
          className="st-search__filter"
          aria-haspopup="dialog"
          aria-label={activeCount ? `Filters, ${activeCount} active` : "Filters"}
          onClick={() => sheet.current?.showModal()}
        >
          <SlidersHorizontal size={18} strokeWidth={1.7} aria-hidden />
          {activeCount ? <span className="st-search__count">{activeCount}</span> : null}
        </button>
      </div>

      <div className="st-chips" role="group" aria-label="Quick filters">
        <button
          type="button"
          className="st-chip st-chip--accent"
          aria-pressed={values.setup === "compatible"}
          onClick={() => toggle("setup", "compatible")}
        >
          Fits my setup
        </button>
        <button
          type="button"
          className="st-chip"
          aria-pressed={values.view === "saved"}
          onClick={() => toggle("view", "saved")}
        >
          Favorites
        </button>
        {(["hot", "iced"] as const).map((style) => (
          <button
            key={style}
            type="button"
            className="st-chip"
            aria-pressed={values.servingStyle === style}
            onClick={() => toggle("servingStyle", style)}
          >
            {style === "hot" ? "Hot" : "Cold / iced"}
          </button>
        ))}
        {methods.map((option) => (
          <button
            key={option.value}
            type="button"
            className="st-chip"
            aria-pressed={values.method === option.value}
            onClick={() => toggle("method", option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="st-finder__status" aria-live="polite">
        {isPending ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            Updating…
          </span>
        ) : (
          <span className="st-cap">
            {resultCount} {values.view === "saved" ? `favorite ${noun}` : noun}
          </span>
        )}
        {activeCount || values.q ? (
          <button
            type="button"
            className="st-link"
            onClick={() => {
              setQuery("");
              apply({ ...defaults });
            }}
          >
            Clear all
          </button>
        ) : null}
      </div>

      <dialog
        ref={sheet}
        className="st-sheet-dialog"
        aria-labelledby="recipe-filters-title"
        onClose={() => sheetTrigger.current?.focus({ preventScroll: true })}
        onClick={(event) => {
          if (event.target === event.currentTarget) sheet.current?.close();
        }}
      >
        <div className="st-sheet">
          <span className="st-sheet__grab" aria-hidden />
          <div className="st-sheet__head">
            <h2 id="recipe-filters-title">Filters</h2>
            <button
              type="button"
              className="st-btn st-btn--ghost"
              disabled={!activeCount}
              onClick={() =>
                apply({
                  view: "mine",
                  visibility: "all",
                  method: "all",
                  servingStyle: undefined,
                  dripperId: "",
                  grinderId: "",
                  filterId: "",
                  setup: "all"
                })
              }
            >
              Reset
            </button>
          </div>
          <div className="st-sheet__body">
            <div className="st-toggle">
              <span id="fits-label">
                Fits my setup
                <small>Only recipes your drippers, grinders and filters can brew</small>
              </span>
              <button
                type="button"
                role="switch"
                className="st-switch"
                aria-checked={values.setup === "compatible"}
                aria-labelledby="fits-label"
                onClick={() => toggle("setup", "compatible")}
              />
            </div>
            <ChipGroup
              label="Show"
              value={values.view}
              options={[
                { value: "mine", label: "My recipes" },
                { value: "saved", label: "Favorites" }
              ]}
              onSelect={(view) => apply({ view })}
            />
            <ChipGroup
              label="Brewer"
              value={values.method}
              options={methodOptions}
              onSelect={(method) => apply({ method })}
            />
            {drippers.length > 0 ? (
              <ChipGroup
                label="Dripper"
                value={values.dripperId}
                options={[{ value: "", label: "Any" }, ...gearOptions(drippers)]}
                onSelect={(dripperId) => apply({ dripperId })}
              />
            ) : null}
            {grinders.length > 0 ? (
              <ChipGroup
                label="Grinder"
                value={values.grinderId}
                options={[{ value: "", label: "Any" }, ...gearOptions(grinders)]}
                onSelect={(grinderId) => apply({ grinderId })}
              />
            ) : null}
            {filters.length > 0 ? (
              <ChipGroup
                label="Filter paper"
                value={values.filterId}
                options={[{ value: "", label: "Any" }, ...gearOptions(filters)]}
                onSelect={(filterId) => apply({ filterId })}
              />
            ) : null}
            <ChipGroup
              label="Visibility"
              value={values.visibility}
              options={visibilityOptions}
              onSelect={(visibility) => apply({ visibility })}
            />
          </div>
          <button
            type="button"
            className="st-btn st-btn--primary st-btn--block"
            onClick={() => sheet.current?.close()}
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : resultCount === 0 ? (
              "No matches — close"
            ) : (
              `Show ${resultCount} ${noun}`
            )}
          </button>
        </div>
      </dialog>
    </div>
  );
}

function gearOptions(items: GearItem[]) {
  return items.map((item) => ({ value: item.id, label: item.name }));
}

function ChipGroup<T extends string>({
  label,
  value,
  options,
  onSelect
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onSelect: (value: T) => void;
}) {
  return (
    <fieldset className="st-chip-group">
      <legend className="st-cap">{label}</legend>
      <div>
        {options.map((option) => (
          <button
            key={option.value || "any"}
            type="button"
            className="st-chip"
            aria-pressed={value === option.value}
            onClick={() => onSelect(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
