export default function NewBrewLoading() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-5 text-2xl font-semibold">Log a brew</h1>
      <p role="status" className="text-sm text-[var(--text-muted)]">
        Loading recipes and coffees…
      </p>
    </div>
  );
}
