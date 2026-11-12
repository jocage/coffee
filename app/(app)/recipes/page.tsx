import Link from "next/link";
import { Download, Plus, Upload } from "lucide-react";
import { RecipeCard } from "@/components/coffee/recipe-card";
import { RecipeRow } from "@/components/coffee/recipe-row";
import { RecipeFiltersForm } from "@/components/forms/recipe-filters-form";
import { getMyGear, getMyRecipes, getSavedRecipes } from "@/lib/data/queries";
import type { BrewMethod, Visibility } from "@/lib/domain";

type SetupFilter = "all" | "compatible";

const visibilityTabs: Array<{ value: Visibility | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "public", label: "Public" },
  { value: "followers", label: "Followers" },
  { value: "unlisted", label: "Unlisted" },
  { value: "private", label: "Private" }
];

const methodFilters: Array<{ value: BrewMethod | "all"; label: string }> = [
  { value: "all", label: "Any" },
  { value: "V60", label: "V60" },
  { value: "Origami", label: "Origami" },
  { value: "Kalita", label: "Kalita" },
  { value: "AeroPress", label: "AeroPress" },
  { value: "Espresso", label: "Espresso" },
  { value: "French Press", label: "French Press" },
  { value: "Switch", label: "Switch" },
  { value: "April", label: "April" },
  { value: "OREA", label: "OREA" },
  { value: "Timemore", label: "Timemore" }
];

export default async function RecipesPage({
  searchParams
}: {
  searchParams: Promise<{
    q?: string;
    visibility?: string;
    view?: string;
    method?: string;
    gearId?: string;
    dripperId?: string;
    grinderId?: string;
    filterId?: string;
    setup?: string;
    imported?: string;
  }>;
}) {
  const params = await searchParams;
  const visibility = visibilityTabs.some((tab) => tab.value === params.visibility)
    ? (params.visibility as Visibility | "all")
    : "all";
  const method = methodFilters.some((option) => option.value === params.method)
    ? (params.method as BrewMethod | "all")
    : "all";
  const view = params.view === "saved" ? "saved" : "mine";
  const setup: SetupFilter = params.setup === "compatible" ? "compatible" : "all";
  const gear = await getMyGear();
  const drippers = gear
    .filter((item) => item.type === "dripper")
    .sort((a, b) => a.name.localeCompare(b.name));
  const grinders = gear
    .filter((item) => item.type === "grinder")
    .sort((a, b) => a.name.localeCompare(b.name));
  const filters = gear
    .filter((item) => item.type === "filter")
    .sort((a, b) => a.name.localeCompare(b.name));
  const legacyGear = gear.find((item) => item.id === params.gearId);
  const dripperId = drippers.some((item) => item.id === params.dripperId)
    ? (params.dripperId ?? "")
    : legacyGear?.type === "dripper"
      ? legacyGear.id
      : "";
  const grinderId = grinders.some((item) => item.id === params.grinderId)
    ? (params.grinderId ?? "")
    : legacyGear?.type === "grinder"
      ? legacyGear.id
      : "";
  const filterId = filters.some((item) => item.id === params.filterId)
    ? (params.filterId ?? "")
    : legacyGear?.type === "filter"
      ? legacyGear.id
      : "";
  const recipes =
    view === "saved"
      ? await getSavedRecipes({
          query: params.q,
          method,
          visibility,
          dripperId,
          grinderId,
          filterId,
          compatible: setup === "compatible",
          gear
        })
      : await getMyRecipes({
          query: params.q,
          method,
          visibility,
          dripperId,
          grinderId,
          filterId,
          compatible: setup === "compatible",
          gear
        });

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 md:px-6">
      <div className="st-page-head">
        <div>
          <h1 className="page-title">Recipes</h1>
          <p className="page-subtitle hidden text-sm md:block">
            Find, adapt and brew — your recipes and the ones you saved.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/recipes/import" className="st-head-action" aria-label="Import recipes">
            <Upload className="h-4 w-4" aria-hidden />
            <span>Import</span>
          </Link>
          <Link
            href="/recipes/export"
            prefetch={false}
            className="st-head-action"
            aria-label="Export recipes as JSON"
          >
            <Download className="h-4 w-4" aria-hidden />
            <span>Export</span>
          </Link>
          <Link
            href="/recipes/new"
            className="st-head-action st-head-action--primary"
            aria-label="New recipe"
          >
            <Plus className="h-4 w-4" aria-hidden />
            <span>New</span>
          </Link>
        </div>
      </div>
      {params.imported ? (
        <div className="st-toast mb-4" role="status">
          Imported {params.imported} recipes.
        </div>
      ) : null}
      <RecipeFiltersForm
        values={{
          q: params.q,
          view,
          visibility,
          method,
          dripperId,
          grinderId,
          filterId,
          setup
        }}
        resultCount={recipes.length}
        visibilityOptions={visibilityTabs}
        methodOptions={methodFilters}
        drippers={drippers}
        grinders={grinders}
        filters={filters}
      />
      {recipes.length > 0 ? (
        <>
          <div className="recipes-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {recipes.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} owned={view === "mine"} />
            ))}
          </div>
          <div className="recipes-rows">
            {recipes.map((recipe) => (
              <RecipeRow key={recipe.id} recipe={recipe} owned={view === "mine"} />
            ))}
          </div>
        </>
      ) : (
        <div className="st-empty">
          <h2>
            {view === "saved"
              ? "No saved recipes match"
              : params.q || method !== "all" || setup !== "all"
                ? "No matches"
                : "No recipes yet"}
          </h2>
          <p>
            {view === "saved"
              ? "Save recipes from public pages to build this list, or clear the filters."
              : "Try fewer filters, or import recipes from the atlas."}
          </p>
          <Link href="/recipes/import" className="st-btn st-btn--secondary">
            <Upload className="h-4 w-4" aria-hidden />
            Import recipes
          </Link>
        </div>
      )}
    </div>
  );
}
