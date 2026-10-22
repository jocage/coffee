import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Coffee, Droplets, Thermometer, NotebookPen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RecipeCard } from "@/components/coffee/recipe-card";
import { getDashboardData } from "@/lib/data/queries";
import { formatDuration } from "@/lib/format";

export default async function HomePage() {
  const dashboard = await getDashboardData();
  const recipe = dashboard.focusRecipe;
  const coffee = dashboard.coffees[0];
  const latest = dashboard.recentBrews[0];
  const saved = dashboard.favoriteRecipes.length ? dashboard.favoriteRecipes : dashboard.recipes;
  return (
    <div className="mx-auto max-w-[1440px]">
      <div className="home-heading reveal">
        <h1>Good morning.</h1>
        <p>Let’s brew something great.</p>
      </div>
      <div className="home-featured stagger">
        <section className="quick-brew">
          {recipe && (
            <div className="quick-brew-image">
              <Image
                src="/images/steep/brewing-ritual.png"
                alt="Coffee brewing ritual"
                fill
                priority
                sizes="(max-width:767px) 100vw, 65vw"
                className="object-cover"
              />
            </div>
          )}
          <div className="quick-brew-copy">
            <p className="page-eyebrow">Quick start</p>
            <h2>Brew now</h2>
            <p className="mt-3 text-sm">{recipe?.title || "Your next good cup starts here."}</p>
            {recipe && (
              <dl className="brew-specs">
                <div>
                  <dt>
                    <Coffee size={15} aria-hidden />
                    {recipe.doseGrams} g
                  </dt>
                  <dd>Dose</dd>
                </div>
                <div>
                  <dt>
                    <Droplets size={15} aria-hidden />
                    {recipe.waterGrams} g
                  </dt>
                  <dd>Water</dd>
                </div>
                <div>
                  <dt>
                    <Thermometer size={15} aria-hidden />
                    {recipe.temperatureCelsius} °C
                  </dt>
                  <dd>Temp</dd>
                </div>
              </dl>
            )}
            <Link href={recipe ? `/brew/${recipe.id}` : "/recipes/new"} className="block mt-6">
              <Button className="w-full">
                {recipe ? "Start brewing" : "Create a recipe"}
                <ArrowRight size={16} aria-hidden />
              </Button>
            </Link>
          </div>
        </section>
        <section className="current-coffee">
          <p className="text-[9px] uppercase tracking-[.16em]">Currently brewing</p>
          {coffee ? (
            <>
              <div className="current-coffee-image">
                <Image
                  src={coffee.imageUrl}
                  alt={coffee.name}
                  fill
                  sizes="230px"
                  className="object-cover"
                />
              </div>
              <Link href={`/coffee/${coffee.slug}`}>
                <h3>{coffee.name}</h3>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{coffee.roaster}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-[9px] text-[var(--text-muted)]">
                  <span>{coffee.process}</span>
                  <span>·</span>
                  <span>{coffee.roastLevel} roast</span>
                </div>
              </Link>
            </>
          ) : (
            <Link href="/coffees/new" className="mt-10 text-sm">
              Add your coffee <ArrowRight size={16} />
            </Link>
          )}
        </section>
      </div>
      <div className="home-summary stagger">
        <section className="summary-card">
          <div className="summary-label">
            <span>Your brewing ritual</span>
            <Coffee size={15} className="text-[var(--accent)]" aria-hidden />
          </div>
          <p className="summary-number">{dashboard.recentBrews.length} cups</p>
          <p className="text-xs text-[var(--text-muted)]">Logged in your journal</p>
          <Link
            href="/brews"
            className="mt-4 inline-flex items-center gap-2 text-xs text-[var(--accent)]"
          >
            Your brewing story <ArrowRight size={13} aria-hidden />
          </Link>
        </section>
        <section className="summary-card">
          <div className="summary-label">
            <span>Recently brewed</span>
            <ArrowRight size={14} aria-hidden />
          </div>
          {latest ? (
            <Link href={`/brews/${latest.id}`} className="mt-5 flex items-center gap-3">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md">
                <Image src={latest.photos[0]} alt="" fill sizes="64px" className="object-cover" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">
                  {latest.recipe?.title || latest.coffee.name}
                </h3>
                <p className="mt-2 text-[10px] text-[var(--text-muted)]">
                  {latest.doseGrams} g · {latest.waterGrams} g ·{" "}
                  {formatDuration(latest.brewTimeSeconds)}
                </p>
              </div>
            </Link>
          ) : (
            <p className="mt-5 text-sm text-[var(--text-muted)]">
              Your first cup is a fresh start.
            </p>
          )}
        </section>
        <section className="summary-card">
          <div className="summary-label">
            <span>Recent notes</span>
            <NotebookPen size={14} aria-hidden />
          </div>
          <p className="mt-5 line-clamp-3 text-xs leading-6 text-[var(--text-muted)]">
            {latest?.tastingNotes ||
              "Notice the sweetness, the texture, the finish. Keep a little memory of every cup."}
          </p>
          {latest && (
            <Link
              href={`/brews/${latest.id}`}
              className="mt-3 block text-[10px] text-[var(--accent)]"
            >
              Read journal entry
            </Link>
          )}
        </section>
      </div>
      <div className="section-heading reveal">
        <h2>
          {dashboard.favoriteRecipes.length ? "Saved for a good cup" : "Your recipe collection"}
        </h2>
        <Link href="/recipes">See all recipes →</Link>
      </div>
      {saved.length ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 stagger">
          {saved.slice(0, 3).map((item) => (
            <RecipeCard recipe={item} key={item.id} owned={item.author.id === dashboard.user.id} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-[var(--text-muted)]">
          Find a recipe you love in{" "}
          <Link href="/explore" className="text-[var(--accent)]">
            Explore
          </Link>
          .
        </p>
      )}
    </div>
  );
}
