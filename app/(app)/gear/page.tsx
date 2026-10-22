import Link from "next/link";
import Image from "next/image";
import { Edit, Eye, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs } from "@/components/ui/tabs";
import { getGear } from "@/lib/data/queries";
import { deleteGearItemAction } from "@/lib/server-actions/gear";

export default async function GearPage({
  searchParams
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const params = await searchParams;
  const allItems = await getGear();
  const items = params.type ? allItems.filter((item) => item.type === params.type) : allItems;

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 md:px-6">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Equipment</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">The tools that make your cup.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/gear/grinders/new">
            <Button icon={<Plus className="h-4 w-4" aria-hidden />}>Add grinder</Button>
          </Link>
          <Link href="/gear/drippers/new">
            <Button variant="secondary">Add dripper</Button>
          </Link>
          <Link href="/gear/filters/new">
            <Button variant="secondary">Add filter</Button>
          </Link>
        </div>
      </div>
      <Tabs
        className="mb-7"
        tabs={[
          { value: "all", label: "All", active: !params.type, href: "/gear" },
          ...[...new Set(allItems.map((item) => item.type))].map((type) => ({
            value: type,
            label: type.charAt(0).toUpperCase() + type.slice(1),
            active: params.type === type,
            href: `/gear?type=${encodeURIComponent(type)}`
          }))
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {items.map((item) => (
          <Card key={item.id} className="catalog-card !p-0">
            <div className="relative aspect-[4/3] overflow-hidden rounded-t-[var(--radius-md)]">
              <Image src={item.imageUrl} alt="" fill sizes="360px" className="object-cover" />
            </div>
            <div className="p-4">
              <Badge>{item.type}</Badge>
              <h2 className="serif mt-3 text-2xl">{item.name}</h2>
              <p className="text-sm text-[var(--text-muted)]">
                {item.brand} · {item.model}
              </p>
              <p className="mt-3 text-sm text-[var(--text-dim)]">{item.notes}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/gear/${item.id}`}>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Eye className="h-4 w-4" aria-hidden />}
                  >
                    Open
                  </Button>
                </Link>
                <Link href={`/gear/${item.id}/edit`}>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Edit className="h-4 w-4" aria-hidden />}
                  >
                    Edit
                  </Button>
                </Link>
                <form action={deleteGearItemAction}>
                  <input type="hidden" name="id" value={item.id} />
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
    </div>
  );
}
