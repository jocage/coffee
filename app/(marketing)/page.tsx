import { ArrowRight, BookOpen, Download, Timer } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CoffeeLogo } from "@/components/coffee/logo";
import { Button } from "@/components/ui/button";
import { getPreviewRecipe } from "@/lib/data/queries";
import { Reveal } from "@/components/motion/reveal";

export default async function LandingPage() {
  const recipe = await getPreviewRecipe();
  return (
    <Reveal>
      <main className="mx-auto max-w-[1500px] px-6 md:px-12">
        <header className="flex items-center justify-between border-b border-[var(--border)] py-8">
          <CoffeeLogo />
          <nav className="flex items-center gap-6 text-xs" aria-label="Marketing">
            <Link href="/explore" className="hidden sm:block">
              Explore recipes
            </Link>
            <Link href="/sign-in">Log in</Link>
            <Link href="/sign-up" className="text-[var(--accent)]">
              Get started →
            </Link>
          </nav>
        </header>
        <section className="grid min-h-[78dvh] items-center gap-10 py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,.9fr)] stagger">
          <div>
            <p className="page-eyebrow">A more mindful way to brew</p>
            <h1 className="text-[clamp(3.6rem,7vw,7rem)] font-semibold leading-[.97]">
              Coffee
              <br />
              better
              <br />
              lives here.
            </h1>
            <p className="mt-7 max-w-sm text-base leading-7 text-[var(--text-muted)]">
              Find your next favorite recipe. Make it your own. Keep a memory of every good cup.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/sign-up">
                <Button size="lg">
                  Start with STEEP
                  <ArrowRight size={17} aria-hidden />
                </Button>
              </Link>
              <Link href="/explore">
                <Button size="lg" variant="secondary">
                  Explore recipes
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
            <Image
              src="/images/steep/brewing-ritual.png"
              alt="The daily coffee brewing ritual"
              fill
              priority
              sizes="(max-width:767px) 100vw, 45vw"
              className="object-cover"
            />
            <div className="absolute bottom-5 left-5 right-5 rounded-lg bg-[var(--background)] p-5">
              <p className="text-[9px] uppercase tracking-[.15em] text-[var(--text-muted)]">
                A good place to begin
              </p>
              <Link
                href={`/r/${recipe.author.handle}/${recipe.slug}`}
                className="mt-2 flex items-center justify-between gap-3 text-lg font-semibold"
              >
                {recipe.title}
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>
        <section className="grid gap-7 border-t border-[var(--border)] py-12 md:grid-cols-3 stagger">
          {[
            {
              icon: BookOpen,
              title: "Find your recipe.",
              text: "Explore methods and ideas from other coffee people."
            },
            {
              icon: Timer,
              title: "Enjoy the ritual.",
              text: "Adapt your recipe and follow each pour at your own pace."
            },
            {
              icon: Download,
              title: "Keep the good cups.",
              text: "Build a personal brew journal and share a beautiful recipe poster."
            }
          ].map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <Icon size={22} strokeWidth={1.5} className="text-[var(--accent)]" />
              <h2 className="mt-5 text-2xl font-semibold">{title}</h2>
              <p className="mt-3 max-w-xs text-sm leading-7 text-[var(--text-muted)]">{text}</p>
            </div>
          ))}
        </section>
        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] py-7 text-[10px] text-[var(--text-muted)]">
          <CoffeeLogo />
          <span>GOOD COFFEE. A BRIGHTER DAY.</span>
        </footer>
      </main>
    </Reveal>
  );
}
