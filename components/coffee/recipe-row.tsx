import { Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Recipe } from "@/lib/domain";
import { formatDuration } from "@/lib/format";

/** Compact, thumb-friendly recipe result with a direct Brew button (mobile list). */
export function RecipeRow({ recipe, owned = false }: { recipe: Recipe; owned?: boolean }) {
  const catalog = Boolean(recipe.sourceRecipe && recipe.id.startsWith("atlas:"));
  const href = catalog ? `/recipes/catalog/${encodeURIComponent(recipe.id)}` : owned ? `/recipes/${recipe.id}` : `/r/${recipe.author.handle}/${recipe.slug}`;
  const temperature =
    recipe.sourceRecipe?.temperature ??
    (recipe.temperatureCelsius > 0 ? `${recipe.temperatureCelsius}°C` : null);
  const meta = [
    recipe.sourceRecipe?.brewer ?? recipe.method,
    `${recipe.doseGrams} g → ${recipe.waterGrams} g`,
    temperature,
    recipe.totalTimeSeconds > 0 ? formatDuration(recipe.totalTimeSeconds) : null
  ].filter(Boolean);
  return (
    <div className="st-recipe">
      <Link href={href} className="st-recipe__main">
        <span className="st-recipe__thumb">
          <Image src={recipe.coverUrl} alt="" fill sizes="52px" className="object-cover" />
        </span>
        <span className="min-w-0">
          <span className="st-recipe__title">{recipe.title}</span>
          <span className="st-recipe__meta">{meta.join(" · ")}</span>
        </span>
      </Link>
      {!catalog ? <Link
        href={`/brew/${recipe.id}`}
        className="st-recipe__go"
        aria-label={`Brew ${recipe.title}`}
      >
        <Play size={18} fill="currentColor" aria-hidden />
      </Link> : null}
    </div>
  );
}
