import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Edit, Share2, Trash2 } from "lucide-react";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RecipeFavoriteButton } from "@/components/coffee/recipe-favorite-button";
import { RecipeVisibilityForm } from "@/components/forms/recipe-visibility-form";
import { getFavoriteRecipeIdsFromDb } from "@/lib/data/repositories";
import { RecipeHero } from "@/components/coffee/recipe-hero";
import { RecipeScalePanel } from "@/components/coffee/recipe-scale-panel";
import { CommentThread } from "@/components/social/comment-thread";
import { getCommentsForTarget, getOwnedRecipeById } from "@/lib/data/queries";
import { deleteRecipeAction } from "@/lib/server-actions/recipes";

export default async function OwnerRecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const recipe = await getOwnedRecipeById(id);

  if (!recipe) {
    notFound();
  }
  if (recipe.sourceRecipe && recipe.id.startsWith("atlas:")) {
    redirect(`/recipes/catalog/${encodeURIComponent(recipe.id)}`);
  }
  const [comments, favorites] = await Promise.all([
    getCommentsForTarget({ targetType: "recipe", targetId: recipe.id }),
    getFavoriteRecipeIdsFromDb(recipe.author.id)
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-5 md:px-6">
      <div className="mb-4">
        <BackButton fallbackHref="/recipes" />
      </div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="page-eyebrow">Your recipe</p>
          {recipe.parentRecipeId?.startsWith("atlas:") ? (
            <p className="text-sm text-[var(--text-muted)]">Catalog copy</p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <RecipeFavoriteButton
            id={recipe.id}
            title={recipe.title}
            favorite={favorites.includes(recipe.id)}
            returnTo={`/recipes/${recipe.id}`}
          />
          <Link href={`/recipes/${recipe.id}/edit`}>
            <Button variant="secondary" icon={<Edit className="h-4 w-4" aria-hidden />}>
              Edit
            </Button>
          </Link>
          <Link href={`/r/${recipe.author.handle}/${recipe.slug}`}>
            <Button icon={<Share2 className="h-4 w-4" aria-hidden />}>Public page</Button>
          </Link>
          <form action={deleteRecipeAction}>
            <input type="hidden" name="id" value={recipe.id} />
            <Button
              type="submit"
              variant="danger"
              icon={<Trash2 className="h-4 w-4" aria-hidden />}
              aria-label="Delete recipe"
            >
              Delete
            </Button>
          </form>
        </div>
      </div>
      <RecipeVisibilityForm id={recipe.id} visibility={recipe.visibility} />
      <RecipeHero recipe={recipe} />
      <RecipeScalePanel recipe={recipe} />
      <Card className="mt-5">
        <CommentThread
          comments={comments}
          targetType="recipe"
          targetId={recipe.id}
          path={`/recipes/${recipe.id}`}
          label="Recipe comment"
        />
      </Card>
    </div>
  );
}
