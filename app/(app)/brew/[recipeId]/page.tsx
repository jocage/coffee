import { RecipeHero } from "@/components/coffee/recipe-hero";
import { StepTable } from "@/components/coffee/step-table";
import { notFound } from "next/navigation";
import Link from "next/link";
import { LiveBrewMode } from "@/components/brews/live-brew-mode";
import { getCoffees, getCurrentUser, getRecipeById } from "@/lib/data/queries";

export default async function BrewModePage({ params }: { params: Promise<{ recipeId: string }> }) {
  const { recipeId } = await params;
  const [recipe, coffees, user] = await Promise.all([
    getRecipeById(recipeId),
    getCoffees(),
    getCurrentUser()
  ]);

  if (!recipe) {
    notFound();
  }

  if (
    recipe.sourceRecipe &&
    (recipe.temperatureCelsius <= 0 ||
      recipe.totalTimeSeconds <= 0 ||
      recipe.sourceRecipe.steps.some((step) => !step.timingIsExact || step.startSeconds === null))
  ) {
    return (
      <div className="space-y-6">
        <p className="text-sm text-[var(--text-muted)]">
          Follow the source timing and conditions below. Edit the recipe to set fixed timings and
          temperature for the automatic brew timer.
        </p>
        <RecipeHero recipe={recipe} hideAction />
        <StepTable steps={recipe.steps} />
        <Link
          className="st-btn st-btn--primary"
          href={`/brews/new?${new URLSearchParams({ recipeId: recipe.id })}`}
        >
          Log this brew
        </Link>
      </div>
    );
  }

  return (
    <LiveBrewMode recipe={recipe} coffees={coffees} defaultVisibility={user.defaultVisibility} />
  );
}
