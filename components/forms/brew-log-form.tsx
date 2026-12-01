"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { Search } from "lucide-react";
import { submitBrewLogAction } from "@/lib/server-actions/brews";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import type { BrewLog, BrewMethod, CoffeeBean, Visibility } from "@/lib/domain";
import type { BrewRecipeOption } from "@/modules/brews/recipe-option";

const brewMethods: BrewMethod[] = [
  "V60",
  "Origami",
  "Kalita",
  "AeroPress",
  "Espresso",
  "French Press",
  "Switch",
  "April",
  "OREA",
  "Timemore"
];
const pageSize = 6;
const labelClassName = "text-sm! normal-case! tracking-normal!";

type ActualSettings = {
  dose?: string;
  water?: string;
  temperature?: string;
  grind?: string;
  time?: string;
};

export function BrewLogForm({
  recipes,
  initialRecipe,
  coffees,
  defaultRecipeId,
  defaultVisibility = "private",
  brewLog,
  actualSettings,
  submitLabel = "Save to journal"
}: {
  recipes: BrewRecipeOption[];
  initialRecipe?: BrewRecipeOption;
  coffees: Pick<CoffeeBean, "id" | "name" | "roaster">[];
  defaultRecipeId?: string;
  defaultVisibility?: Visibility;
  brewLog?: BrewLog;
  actualSettings?: ActualSettings;
  submitLabel?: string;
}) {
  const initialRecipeId = brewLog?.recipe?.id ?? defaultRecipeId;
  const initialCoffeeId = brewLog?.coffee.id ?? initialRecipe?.coffeeId;
  const [selectedRecipe, setSelectedRecipe] = useState(initialRecipe);
  const [coffeeId, setCoffeeId] = useState(
    coffees.find((coffee) => coffee.id === initialCoffeeId)?.id ?? coffees[0]?.id ?? ""
  );
  const [visibility, setVisibility] = useState(brewLog?.visibility ?? defaultVisibility);
  const [useActualSettings, setUseActualSettings] = useState(
    Boolean(initialRecipe && actualSettings)
  );
  const [error, dispatch, pending] = useActionState(submitBrewLogAction, null);

  function chooseRecipe(recipe?: BrewRecipeOption) {
    if (selectedRecipe?.id === recipe?.id) return;
    setSelectedRecipe(recipe);
    setUseActualSettings(false);
    if (!brewLog && recipe?.coffeeId && coffees.some((coffee) => coffee.id === recipe.coffeeId)) {
      setCoffeeId(recipe.coffeeId);
    }
  }

  return (
    <form
      action={dispatch}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const formData = new FormData(event.currentTarget);
        startTransition(() => dispatch(formData));
      }}
      className="grid gap-4 sm:gap-5"
    >
      {brewLog ? <input type="hidden" name="id" value={brewLog.id} /> : null}
      <input type="hidden" name="recipeId" value={selectedRecipe?.id ?? ""} />

      <BrewRecipePicker
        recipes={recipes}
        selectedRecipe={selectedRecipe}
        unavailable={Boolean(initialRecipeId && !initialRecipe)}
        showBrewLink={!brewLog && !useActualSettings}
        onChoose={chooseRecipe}
      />

      <div className="grid grid-cols-[minmax(0,1fr)_5rem] gap-3 sm:grid-cols-[minmax(0,1fr)_6rem] sm:gap-4">
        <div>
          <Label htmlFor="coffeeId" className={labelClassName}>
            Coffee
          </Label>
          {coffees.length > 0 ? (
            <Select
              id="coffeeId"
              name="coffeeId"
              value={coffeeId}
              onChange={(event) => setCoffeeId(event.target.value)}
              required
            >
              {coffees.map((coffee) => (
                <option key={coffee.id} value={coffee.id}>
                  {coffee.name} · {coffee.roaster}
                </option>
              ))}
            </Select>
          ) : (
            <p className="text-sm" id="coffeeId">
              <Link href="/coffees/new" className="st-link">
                Add coffee
              </Link>{" "}
              to save this brew.
            </p>
          )}
        </div>
        <Field id="rating" label="Rating" value={brewLog?.rating ?? 5} min={1} max={5} />
      </div>

      <div>
        <Label htmlFor="tastingNotes" className={labelClassName}>
          Notes
        </Label>
        <Textarea
          id="tastingNotes"
          name="tastingNotes"
          className="min-h-20! max-sm:text-base"
          placeholder="What stood out?"
          maxLength={1200}
          defaultValue={brewLog?.tastingNotes ?? ""}
        />
      </div>

      <BrewSettings
        key={brewLog?.id ?? selectedRecipe?.id ?? "free"}
        brewLog={brewLog}
        recipe={selectedRecipe}
        actualSettings={useActualSettings ? actualSettings : undefined}
        visibility={visibility}
        onVisibilityChange={setVisibility}
      />

      {error ? (
        <p role="alert" className="text-sm text-[var(--danger)]">
          {error}
        </p>
      ) : null}
      <Button type="submit" className="w-full" disabled={pending || coffees.length === 0}>
        {pending ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}

function BrewRecipePicker({
  recipes,
  selectedRecipe,
  unavailable,
  showBrewLink,
  onChoose
}: {
  recipes: BrewRecipeOption[];
  selectedRecipe?: BrewRecipeOption;
  unavailable: boolean;
  showBrewLink: boolean;
  onChoose: (recipe?: BrewRecipeOption) => void;
}) {
  const [picking, setPicking] = useState(false);
  const [query, setQuery] = useState("");
  const [method, setMethod] = useState("");
  const [servingStyle, setServingStyle] = useState("");
  const [visibleCount, setVisibleCount] = useState(pageSize);

  const terms = searchText(query).trim().split(/\s+/).filter(Boolean);
  const matching = picking
    ? recipes.filter((recipe) => {
        if (method && recipe.method !== method) return false;
        if (servingStyle && recipe.servingStyle !== servingStyle) return false;
        const text = searchText(
          [recipe.title, recipe.subtitle, recipe.method, recipe.authorName].join(" ")
        );
        return terms.every((term) => text.includes(term));
      })
    : [];

  function chooseRecipe(recipe?: BrewRecipeOption) {
    onChoose(recipe);
    setPicking(false);
    setQuery("");
    setMethod("");
    setServingStyle("");
    setVisibleCount(pageSize);
    requestAnimationFrame(() => {
      document.getElementById(recipe ? "change-brew-recipe" : "coffeeId")?.focus();
    });
  }

  return (
    <section className="grid gap-3" aria-labelledby="brew-recipe-heading">
      <h2 id="brew-recipe-heading" className="text-sm font-semibold">
        My recipes <span className="font-normal text-[var(--text-muted)]">· optional</span>
      </h2>
      {selectedRecipe ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="font-semibold">{selectedRecipe.title}</p>
            <p className="text-sm text-[var(--text-muted)]">
              {selectedRecipe.method} · {selectedRecipe.doseGrams} g / {selectedRecipe.waterGrams} g
            </p>
          </div>
          {recipes.length > 0 ? (
            <Button
              id="change-brew-recipe"
              type="button"
              variant="secondary"
              aria-expanded={picking}
              onClick={() => {
                setPicking(!picking);
                if (!picking)
                  requestAnimationFrame(() =>
                    document.getElementById("brew-recipe-search")?.focus()
                  );
              }}
            >
              {picking ? "Close search" : "Change recipe"}
            </Button>
          ) : null}
        </div>
      ) : unavailable ? (
        <p className="text-sm text-[var(--text-muted)]">
          This recipe is unavailable. You can still log a brew without it.
        </p>
      ) : null}
      {recipes.length === 0 && !selectedRecipe ? (
        <p className="text-sm text-[var(--text-muted)]">
          Your list is empty.{" "}
          <Link className="st-link" href="/recipes/catalog">
            Browse the shared catalog
          </Link>{" "}
          or log a brew without a recipe.
        </p>
      ) : null}
      {recipes.length > 0 && (!selectedRecipe || picking) ? (
        <div className="grid gap-2">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_8rem_8rem]">
            <div className="relative col-span-2 sm:col-span-1">
              <Search
                size={17}
                aria-hidden
                className="pointer-events-none absolute top-3.5 left-3 text-[var(--text-muted)]"
              />
              <Input
                id="brew-recipe-search"
                type="search"
                aria-label="Search recipes"
                placeholder="Search my recipes"
                className="pl-9 max-sm:text-base"
                value={query}
                onFocus={() => setPicking(true)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") event.preventDefault();
                }}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPicking(true);
                  setVisibleCount(pageSize);
                }}
              />
            </div>
            <Select
              aria-label="Filter recipes by method"
              className={picking ? undefined : "max-sm:hidden"}
              value={method}
              onChange={(event) => {
                setMethod(event.target.value);
                setPicking(true);
                setVisibleCount(pageSize);
              }}
            >
              <option value="">All methods</option>
              {brewMethods
                .filter((value) => recipes.some((recipe) => recipe.method === value))
                .map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
            </Select>
            <Select
              aria-label="Filter recipes by serving style"
              className={picking ? undefined : "max-sm:col-span-2"}
              value={servingStyle}
              onChange={(event) => {
                setServingStyle(event.target.value);
                setPicking(true);
                setVisibleCount(pageSize);
              }}
            >
              <option value="">Hot &amp; cold</option>
              <option value="hot">Hot</option>
              <option value="iced">Cold / iced</option>
            </Select>
          </div>
          {picking ? (
            <div className="grid gap-1">
              <div className="flex flex-wrap items-center justify-between gap-x-3">
                <p role="status" className="text-sm text-[var(--text-muted)]">
                  {matching.length === 0
                    ? "No recipes match these filters."
                    : `${matching.length} ${matching.length === 1 ? "recipe" : "recipes"}`}
                </p>
                <Button type="button" variant="ghost" onClick={() => chooseRecipe()}>
                  Continue without recipe
                </Button>
              </div>
              {matching.length > 0 ? (
                <ul className="max-h-60 divide-y divide-[var(--border)] overflow-y-auto rounded-[var(--radius-sm)] border border-[var(--border)]">
                  {matching.slice(0, visibleCount).map((recipe) => (
                    <li key={recipe.id}>
                      <button
                        type="button"
                        className="focus-ring block w-full px-3 py-2.5 text-left hover:bg-[var(--surface-soft)]"
                        onClick={() => chooseRecipe(recipe)}
                      >
                        <span className="block font-medium">{recipe.title}</span>
                        <span className="block text-sm text-[var(--text-muted)]">
                          {recipe.subtitle || `${recipe.method} · ${recipe.authorName}`}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              {matching.length > visibleCount ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setVisibleCount(visibleCount + pageSize)}
                >
                  Show more recipes
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
      {selectedRecipe && showBrewLink && !picking ? (
        <Link
          className="st-link w-fit text-sm"
          href={`/brew/${encodeURIComponent(selectedRecipe.id)}`}
        >
          Brew with this recipe
        </Link>
      ) : null}
    </section>
  );
}

function BrewSettings({
  brewLog,
  recipe,
  actualSettings,
  visibility,
  onVisibilityChange
}: {
  brewLog?: BrewLog;
  recipe?: BrewRecipeOption;
  actualSettings?: ActualSettings;
  visibility: Visibility;
  onVisibilityChange: (value: Visibility) => void;
}) {
  const [valuesChanged, setValuesChanged] = useState(false);
  const method = brewLog?.method ?? recipe?.method ?? "V60";
  const dose = brewLog?.doseGrams ?? bounded(actualSettings?.dose, 0.1) ?? recipe?.doseGrams ?? 15;
  const water =
    brewLog?.waterGrams ?? bounded(actualSettings?.water, 0.1) ?? recipe?.waterGrams ?? 250;
  const temperature =
    brewLog?.temperatureCelsius ??
    bounded(actualSettings?.temperature, 50, 100) ??
    (recipe ? recipe.temperatureCelsius || "" : 93);
  const time =
    brewLog?.brewTimeSeconds ??
    bounded(actualSettings?.time, 1) ??
    (recipe ? recipe.totalTimeSeconds || "" : 180);

  return (
    <details
      open={brewLog || !temperature || !time ? true : undefined}
      className="rounded-[var(--radius-sm)] border border-[var(--border)] px-3"
      onChange={() => setValuesChanged(true)}
      onInvalid={(event) => {
        event.currentTarget.open = true;
      }}
    >
      <summary className="focus-ring cursor-pointer py-3 text-sm font-medium">
        Brew details{" "}
        {!valuesChanged ? (
          <span className="ml-1 font-normal text-[var(--text-muted)]">
            {method} · {dose} g / {water} g
          </span>
        ) : null}
      </summary>
      <div className="grid gap-3 pb-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="method" className={labelClassName}>
            Brew method
          </Label>
          <Select id="method" name="method" defaultValue={method}>
            {brewMethods.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="visibility" className={labelClassName}>
            Visibility
          </Label>
          <Select
            id="visibility"
            name="visibility"
            value={visibility}
            onChange={(event) => onVisibilityChange(event.target.value as Visibility)}
          >
            <option value="private">Private</option>
            <option value="followers">Followers</option>
            <option value="unlisted">Unlisted</option>
            <option value="public">Public</option>
          </Select>
        </div>
        <Field id="doseGrams" label="Dose (g)" value={dose} min={0.1} step="any" />
        <Field
          id="waterGrams"
          label="Water in / total water (g)"
          value={water}
          min={0.1}
          step="any"
        />
        <Field
          id="temperatureCelsius"
          label="Temperature (°C)"
          value={temperature}
          min={50}
          max={100}
        />
        <Field id="brewTimeSeconds" label="Brew time (s)" value={time} min={1} />
        <div className="sm:col-span-2">
          <Label htmlFor="grindSetting" className={labelClassName}>
            Grind setting
          </Label>
          <Input
            id="grindSetting"
            name="grindSetting"
            className="max-sm:text-base"
            placeholder="Optional"
            maxLength={200}
            defaultValue={
              brewLog?.grindSetting ??
              actualSettings?.grind?.slice(0, 200) ??
              recipe?.grindSetting ??
              ""
            }
          />
        </div>
        <Field
          id="outputGrams"
          label="Beverage yield (g)"
          value={
            brewLog
              ? (brewLog.outputGrams ?? "")
              : recipe?.method === "Espresso"
                ? recipe.waterGrams
                : ""
          }
          min={0.1}
          step="any"
          optional
        />
        <Field
          id="pressureBars"
          label="Pressure (bar)"
          value={brewLog?.pressureBars ?? ""}
          min={0.1}
          max={20}
          step="any"
          optional
        />
      </div>
    </details>
  );
}

function Field({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  optional = false
}: {
  id: string;
  label: string;
  value: string | number;
  min: number;
  max?: number;
  step?: number | "any";
  optional?: boolean;
}) {
  return (
    <div>
      <Label htmlFor={id} className={labelClassName}>
        {label}
      </Label>
      <Input
        id={id}
        name={id}
        type="number"
        step={step}
        min={min}
        max={max}
        required={!optional}
        className="max-sm:text-base"
        defaultValue={value}
        placeholder={optional ? "Optional" : "Enter actual value"}
      />
    </div>
  );
}

function bounded(value: string | undefined, min: number, max = Infinity) {
  if (!value) return undefined;
  const number = Number(value);
  return Number.isFinite(number) && number >= min && number <= max ? number : undefined;
}

function searchText(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
