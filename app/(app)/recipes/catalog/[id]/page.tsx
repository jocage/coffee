import Link from "next/link";
import { notFound } from "next/navigation";
import { RecipeFavoriteButton } from "@/components/coffee/recipe-favorite-button";
import { RecipeHero } from "@/components/coffee/recipe-hero";
import { StepTable } from "@/components/coffee/step-table";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/data/queries";
import { getCatalogRecipeFromDb, getFavoriteRecipeIdsFromDb } from "@/lib/data/repositories";
import { copyCatalogRecipeAction } from "@/lib/server-actions/recipes";

export default async function CatalogRecipePage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, viewer] = await Promise.all([params, getCurrentUser()]);
  const [recipe, favorites] = await Promise.all([
    getCatalogRecipeFromDb(id.replace(/%3A/gi, ":")),
    getFavoriteRecipeIdsFromDb(viewer.id)
  ]);
  if (!recipe) notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/recipes/catalog" className="st-link text-sm">
          Shared catalog
        </Link>
        <form action={copyCatalogRecipeAction}>
          <input type="hidden" name="id" value={recipe.id} />
          <Button type="submit">Copy to my recipes</Button>
        </form>
        <RecipeFavoriteButton
          id={recipe.id}
          title={recipe.title}
          favorite={favorites.includes(recipe.id)}
          returnTo={`/recipes/catalog/${encodeURIComponent(recipe.id)}`}
        />
      </div>
      <RecipeHero recipe={recipe} hideAction />
      <StepTable steps={recipe.steps} />
    </div>
  );
}
