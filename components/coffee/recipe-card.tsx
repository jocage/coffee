import { ArrowUpRight, Coffee, Droplets, Thermometer } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import type { Recipe } from "@/lib/domain";

export function RecipeCard({
  recipe,
  compact = false,
  priority = false,
  owned = false
}: {
  recipe: Recipe;
  compact?: boolean;
  priority?: boolean;
  owned?: boolean;
}) {
  return (
    <Card className="recipe-card overflow-hidden !p-0">
      <Link
        href={recipe.sourceRecipe && recipe.id.startsWith("atlas:")
          ? `/recipes/catalog/${encodeURIComponent(recipe.id)}`
          : owned ? `/recipes/${recipe.id}` : `/r/${recipe.author.handle}/${recipe.slug}`}
        className="focus-ring block h-full"
      >
        <div className={compact ? "grid grid-cols-[96px_minmax(0,1fr)]" : ""}>
          <div className={`recipe-image relative ${compact ? "h-full min-h-28" : "aspect-[1.65]"}`}>
            <Image
              src={recipe.coverUrl}
              alt={`${recipe.method} coffee brewing`}
              fill
              priority={priority}
              sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw"
              className="object-cover"
            />
          </div>
          <div className="p-4">
            <div className="flex items-start justify-between gap-3">
              <h3>{recipe.title}</h3>
              <ArrowUpRight
                aria-hidden
                size={16}
                className="mt-1 shrink-0 text-[var(--text-dim)]"
              />
            </div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">{recipe.sourceRecipe?.author ?? recipe.author.displayName}</p>
            <p className="mt-3 line-clamp-2 text-xs leading-5 text-[var(--text-muted)]">
              {recipe.subtitle || recipe.flavorNotes.join(", ")}
            </p>
            {!compact && (
              <div className="recipe-specs">
                <span>
                  <Coffee size={13} aria-hidden />
                  {recipe.doseGrams} g
                </span>
                <span>
                  <Droplets size={13} aria-hidden />
                  {recipe.waterGrams} g
                </span>
                <span>
                  <Thermometer size={13} aria-hidden />
                  {recipe.sourceRecipe?.temperature ?? `${recipe.temperatureCelsius} °C`}
                </span>
              </div>
            )}
          </div>
        </div>
      </Link>
    </Card>
  );
}
