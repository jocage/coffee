import Link from "next/link";
import Image from "next/image";
import { Edit, Eye, Plus, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getCoffees } from "@/lib/data/queries";
import { deleteCoffeeAction } from "@/lib/server-actions/coffee";

export default async function CoffeesPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; roast?: string }>;
}) {
  const params = await searchParams;
  const allCoffees = await getCoffees();
  const coffees = allCoffees.filter(
    (coffee) =>
      (!params.roast || coffee.roastLevel === params.roast) &&
      (!params.q ||
        `${coffee.name} ${coffee.roaster} ${coffee.origin}`
          .toLowerCase()
          .includes(params.q.toLowerCase()))
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 md:px-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="page-eyebrow">My coffees</p>
          <h1 className="page-title">
            Your coffee,
            <br />
            <span className="font-normal text-[var(--text-muted)]">beautifully organized.</span>
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            The beans behind your favorite cups.
          </p>
        </div>
        <Link href="/coffees/new">
          <Button icon={<Plus className="h-4 w-4" aria-hidden />}>Add coffee</Button>
        </Link>
      </div>
      <form className="mb-6 flex flex-wrap gap-3" action="/coffees">
        <input
          name="q"
          aria-label="Search your coffees"
          placeholder="Search coffees, roasters, origins…"
          defaultValue={params.q}
          className="focus-ring min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--background-elevated)] px-4 py-3 text-sm"
        />
        <select
          name="roast"
          aria-label="Roast"
          defaultValue={params.roast || ""}
          className="focus-ring rounded-lg border border-[var(--border)] px-3 text-xs"
        >
          <option value="">All roasts</option>
          {[...new Set(allCoffees.map((coffee) => coffee.roastLevel))].map((roast) => (
            <option key={roast} value={roast}>
              {roast}
            </option>
          ))}
        </select>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>
      <p className="mb-5 text-xs text-[var(--text-muted)]">{coffees.length} coffees</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {coffees.map((coffee, index) => (
          <Card key={coffee.id} className="catalog-card !p-0">
            <div className="relative aspect-square overflow-hidden rounded-t-[var(--radius-md)]">
              <Image
                src={coffee.imageUrl}
                alt=""
                fill
                priority={index === 0}
                sizes="360px"
                className="object-cover"
              />
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between">
                <Badge>{coffee.roastLevel}</Badge>
                <span className="flex items-center gap-1 text-sm text-[var(--accent)]">
                  <Star className="h-4 w-4 fill-current" />
                  {coffee.rating}
                </span>
              </div>
              <h2 className="serif mt-3 text-2xl">{coffee.name}</h2>
              <p className="text-sm text-[var(--text-muted)]">
                {coffee.roaster} · {coffee.origin}
              </p>
              <p className="mt-3 text-sm text-[var(--text-dim)]">{coffee.flavorNotes.join(", ")}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/coffee/${coffee.slug}`}>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Eye className="h-4 w-4" aria-hidden />}
                  >
                    Open
                  </Button>
                </Link>
                <Link href={`/coffees/${coffee.id}/edit`}>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Edit className="h-4 w-4" aria-hidden />}
                  >
                    Edit
                  </Button>
                </Link>
                <form action={deleteCoffeeAction}>
                  <input type="hidden" name="id" value={coffee.id} />
                  <Button
                    type="submit"
                    variant="danger"
                    size="sm"
                    icon={<Trash2 className="h-4 w-4" aria-hidden />}
                  >
                    Delete
                  </Button>
                </form>
              </div>
            </div>
          </Card>
        ))}
      </div>
      {coffees.length === 0 && (
        <p className="py-12 text-sm text-[var(--text-muted)]">No coffees match your search.</p>
      )}
    </div>
  );
}
