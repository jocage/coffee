import { notFound } from "next/navigation";
import { BrewLogForm } from "@/components/forms/brew-log-form";
import { Card, CardTitle } from "@/components/ui/card";
import { getCoffees, getCurrentUser, getOwnedBrewLogById } from "@/lib/data/queries";
import { getBrewRecipeOptionsFromDb } from "@/lib/data/repositories";

export default async function EditBrewLogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [brewLog, user, coffees] = await Promise.all([
    getOwnedBrewLogById(id),
    getCurrentUser(),
    getCoffees()
  ]);

  if (!brewLog) {
    notFound();
  }
  const { recipes, initialRecipe } = await getBrewRecipeOptionsFromDb(user.id, brewLog.recipe?.id);

  return (
    <div className="mx-auto max-w-4xl px-4 py-5 md:px-6">
      <h1 className="mb-5 text-3xl font-bold">Edit Brew Log</h1>
      <Card>
        <CardTitle>Actual brew</CardTitle>
        <BrewLogForm
          recipes={recipes}
          initialRecipe={initialRecipe}
          coffees={coffees.map(({ id, name, roaster }) => ({ id, name, roaster }))}
          brewLog={brewLog}
          submitLabel="Update Brew Log"
        />
      </Card>
    </div>
  );
}
