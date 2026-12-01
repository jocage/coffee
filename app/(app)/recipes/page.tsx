import Link from "next/link";
import { Download, Plus, Upload } from "lucide-react";
import { RecipeFavoriteButton } from "@/components/coffee/recipe-favorite-button";
import { RecipeCard } from "@/components/coffee/recipe-card";
import { RecipeRow } from "@/components/coffee/recipe-row";
import { RecipeFiltersForm } from "@/components/forms/recipe-filters-form";
import { getCurrentUser, getMyGear, getMyRecipes, getSavedRecipes } from "@/lib/data/queries";
import { recipeServingStyleSchema } from "@/lib/validators/recipes";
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
    serve?: string;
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
  const servingStyle = recipeServingStyleSchema.safeParse(params.serve).data;
  const view = params.view === "saved" ? "saved" : "mine";
  const favoritesQuery = new URLSearchParams({ view: "saved" });
  for (const [key, value] of Object.entries(params)) {
    if (key !== "view" && key !== "favorite" && typeof value === "string" && value)
      favoritesQuery.set(key, value);
  }
  const setup: SetupFilter = params.setup === "compatible" ? "compatible" : "all";
  const [gear, viewer] = await Promise.all([getMyGear(), getCurrentUser()]);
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
          servingStyle,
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
          servingStyle,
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
          <Link href="/recipes/catalog" className="st-head-action w-auto! shrink-0 px-3!">
            Catalog
          </Link>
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
          servingStyle,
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
        view === "saved" ? (
          <ul className="divide-y divide-[var(--border)]">
            {recipes.map((recipe) => {
              const href =
                recipe.sourceRecipe && recipe.id.startsWith("atlas:")
                  ? `/recipes/catalog/${encodeURIComponent(recipe.id)}`
                  : recipe.author.id === viewer.id
                    ? `/recipes/${recipe.id}`
                    : `/r/${recipe.author.handle}/${recipe.slug}`;
              return (
                <li
                  key={recipe.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <Link href={href} className="st-link font-medium">
                      {recipe.title}
                    </Link>
                    <p className="text-sm text-[var(--text-muted)]">{recipe.method}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {!href.startsWith("/recipes/catalog/") ? (
                      <Link
                        href={`/brew/${recipe.id}`}
                        className="st-btn st-btn--secondary"
                        aria-label={`Brew ${recipe.title}`}
                      >
                        Brew
                      </Link>
                    ) : null}
                    <RecipeFavoriteButton
                      id={recipe.id}
                      title={recipe.title}
                      favorite
                      returnTo={`/recipes?${favoritesQuery}`}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <>
            <div className="recipes-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {recipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  owned={recipe.author.id === viewer.id}
                />
              ))}
            </div>
            <div className="recipes-rows">
              {recipes.map((recipe) => (
                <RecipeRow key={recipe.id} recipe={recipe} owned={recipe.author.id === viewer.id} />
              ))}
            </div>
          </>
        )
      ) : (
        <div className="st-empty">
          <h2>
            {view === "saved"
              ? "No favorites match"
              : params.q || servingStyle || method !== "all" || setup !== "all"
                ? "No matches"
                : "No recipes yet"}
          </h2>
          <p>
            {view === "saved"
              ? "Add recipes to favorites from the catalog or your recipe page."
              : "Copy a recipe from the shared catalog, or try fewer filters."}
          </p>
          <Link href="/recipes/catalog" className="st-btn st-btn--secondary">
            Browse shared catalog
          </Link>
        </div>
      )}
    </div>
  );
}
