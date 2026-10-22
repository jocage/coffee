import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Recipe } from "@/lib/domain";
import { Button } from "@/components/ui/button";
import { formatDuration } from "@/lib/format";
export function RecipeHero({
  recipe,
  hideAction = false
}: {
  recipe: Recipe;
  hideAction?: boolean;
}) {
  return (
    <div className="detail-hero stagger">
      <div className="detail-photo">
        <Image
          src={recipe.coverUrl}
          alt={`${recipe.method} brewer`}
          fill
          priority
          sizes="(max-width:767px) 100vw, 45vw"
          className="object-cover"
        />
      </div>
      <div className="detail-copy">
        <p className="page-eyebrow">Recipe</p>
        <h1>{recipe.title}</h1>
        <p className="mt-4 text-sm text-[var(--text-muted)]">
          {recipe.sourceRecipe?.author ?? recipe.author.displayName} ·{" "}
          {recipe.sourceRecipe?.brewer ?? recipe.method}
        </p>
        <p className="mt-5 text-sm leading-7 text-[var(--text-muted)]">{recipe.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {recipe.flavorNotes.map((note) => (
            <span
              key={note}
              className="rounded-full border border-[var(--border)] px-3 py-1 text-[10px]"
            >
              {note}
            </span>
          ))}
        </div>
        <dl className="brew-specs">
          {[
            ["Dose", `${recipe.doseGrams} g`],
            ["Water", `${recipe.waterGrams} g`],
            ["Temperature", recipe.sourceRecipe?.temperature ?? `${recipe.temperatureCelsius} °C`],
            ["Total time", recipe.sourceRecipe?.drawdown ?? formatDuration(recipe.totalTimeSeconds)]
          ].map(([label, value]) => (
            <div key={label}>
              <dt>{value}</dt>
              <dd>{label}</dd>
            </div>
          ))}
        </dl>
        {!hideAction && (
          <Link href={`/brew/${recipe.id}`}>
            <Button className="w-full" size="lg">
              Use this recipe
              <ArrowRight size={17} aria-hidden />
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
