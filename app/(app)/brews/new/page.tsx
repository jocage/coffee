import { getCoffees, getCurrentUser } from "@/lib/data/queries";
import { getBrewRecipeOptionsFromDb } from "@/lib/data/repositories";
import { Card } from "@/components/ui/card";
import { BrewLogForm } from "@/components/forms/brew-log-form";

export default async function NewBrewLogPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [params, user, coffees] = await Promise.all([searchParams, getCurrentUser(), getCoffees()]);
  const { recipeId, ...settings } = Object.fromEntries(
    ["recipeId", "dose", "water", "temperature", "grind", "time"].map((key) => [
      key,
      typeof params[key] === "string" ? params[key] : undefined
    ])
  );
  const { recipes, initialRecipe } = await getBrewRecipeOptionsFromDb(user.id, recipeId);
  const actualSettings = Object.values(settings).some((value) => value !== undefined)
    ? settings
    : undefined;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-5 text-2xl font-semibold">Log a brew</h1>
      <Card>
        <BrewLogForm
          key={JSON.stringify({ recipeId, actualSettings })}
          recipes={recipes}
          initialRecipe={initialRecipe}
          coffees={coffees.map(({ id, name, roaster }) => ({ id, name, roaster }))}
          defaultRecipeId={recipeId}
          defaultVisibility={user.defaultVisibility}
          actualSettings={actualSettings}
        />
      </Card>
    </div>
  );
}
