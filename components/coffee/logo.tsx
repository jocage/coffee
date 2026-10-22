import Link from "next/link";
export function CoffeeLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/home" className="steep-wordmark focus-ring" aria-label="STEEP home">
      {compact ? "S" : "STEEP"}
    </Link>
  );
}
