import Link from "next/link";
import { RecipeFavoriteButton } from "@/components/coffee/recipe-favorite-button";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { getCurrentUser } from "@/lib/data/queries";
import { getCatalogRecipesFromDb, getFavoriteRecipeIdsFromDb } from "@/lib/data/repositories";
import { recipeServingStyleSchema } from "@/lib/validators/recipes";

export default async function RecipeCatalogPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; serve?: string; page?: string }>;
}) {
  const [params, viewer] = await Promise.all([searchParams, getCurrentUser()]);
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const servingStyle = recipeServingStyleSchema.safeParse(params.serve).data;
  const [recipes, favorites] = await Promise.all([
    getCatalogRecipesFromDb({ query, servingStyle }),
    getFavoriteRecipeIdsFromDb(viewer.id)
  ]);
  const pageSize = 24;
  const lastPage = Math.max(1, Math.ceil(recipes.length / pageSize));
  const page = Math.min(lastPage, Math.max(1, Number.parseInt(params.page ?? "", 10) || 1));
  const pageRecipes = recipes.slice((page - 1) * pageSize, page * pageSize);
  const paginationHref = (nextPage: number) => {
    const next = new URLSearchParams({ page: String(nextPage) });
    if (query) next.set("q", query);
    if (servingStyle) next.set("serve", servingStyle);
    return `/recipes/catalog?${next}`;
  };
  const favoriteIds = new Set(favorites);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="st-page-head">
        <h1 className="page-title">Shared recipe catalog</h1>
        <Link href="/recipes" className="st-head-action w-auto! px-3!">
          My recipes
        </Link>
      </div>
      <form
        className="mb-5 grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:grid-cols-[minmax(0,1fr)_8rem_auto]"
        action="/recipes/catalog"
      >
        <Input
          type="search"
          name="q"
          defaultValue={query}
          aria-label="Search shared recipes"
          placeholder="Search recipe, brewer or author"
          className="col-span-2 sm:col-span-1"
        />
        <Select
          name="serve"
          defaultValue={servingStyle ?? ""}
          aria-label="Filter recipes by serving style"
        >
          <option value="">All serving styles</option>
          <option value="hot">Hot</option>
          <option value="iced">Cold / iced</option>
        </Select>
        <Button type="submit">Search</Button>
      </form>
      {recipes.length ? (
        <ul className="divide-y divide-[var(--border)]">
          {pageRecipes.map((recipe) => (
            <li key={recipe.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <Link
                  className="st-link font-medium"
                  href={`/recipes/catalog/${encodeURIComponent(recipe.id)}`}
                  prefetch={false}
                >
                  {recipe.title}
                </Link>
                <p className="text-sm text-[var(--text-muted)]">
                  {recipe.method} ·{" "}
                  {recipe.servingStyle === "iced"
                    ? "Cold / iced"
                    : recipe.servingStyle === "hot"
                      ? "Hot"
                      : "Unspecified"}{" "}
                  · {recipe.doseGrams} g / {recipe.waterGrams} g
                </p>
              </div>
              <RecipeFavoriteButton
                id={recipe.id}
                title={recipe.title}
                favorite={favoriteIds.has(recipe.id)}
                returnTo={paginationHref(page)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-6 text-sm text-[var(--text-muted)]">
          No shared recipes match these filters.
        </p>
      )}
      {lastPage > 1 ? (
        <nav className="mt-4 flex flex-wrap items-center gap-3" aria-label="Catalog pages">
          <span className="text-sm text-[var(--text-muted)]">
            Page {page} of {lastPage}
          </span>
          {page > 1 ? (
            <Link className="st-btn st-btn--secondary" href={paginationHref(page - 1)}>
              Previous
            </Link>
          ) : null}
          {page < lastPage ? (
            <Link className="st-btn st-btn--secondary" href={paginationHref(page + 1)}>
              Next
            </Link>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
