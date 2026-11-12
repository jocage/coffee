"use client";

import { Check, Loader2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import type { CoffeeBean, Recipe, Visibility } from "@/lib/domain";
import { formatDuration } from "@/lib/format";
import { saveBrewLogAction } from "@/lib/server-actions/brews";

const tastes = [
  "Sweet",
  "Bright",
  "Juicy",
  "Floral",
  "Balanced",
  "Sour",
  "Bitter",
  "Thin",
  "Heavy"
];
const scale = ["Flat", "Fine", "Good", "Great", "Stunning"];

/**
 * Post-brew sheet: everything the timer knows is already filled in, so logging a cup
 * is a score, a couple of taste words and an optional note.
 */
export function QuickLogSheet({
  recipe,
  elapsedSeconds,
  coffees,
  defaultVisibility,
  detailsHref,
  onSubmit,
  onClose
}: {
  recipe: Recipe;
  elapsedSeconds: number;
  coffees: CoffeeBean[];
  defaultVisibility: Visibility;
  detailsHref: string;
  onSubmit: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [rating, setRating] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const defaultCoffee =
    coffees.find((coffee) => coffee.id === recipe.coffee?.id)?.id ?? coffees[0]?.id ?? "";
  const tastingNotes = [picked.length ? `${picked.join(", ")}.` : "", notes.trim()]
    .filter(Boolean)
    .join(" ")
    .slice(0, 1200);

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="st-sheet-dialog"
      aria-labelledby="quick-log-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
    >
      <form action={saveBrewLogAction} onSubmit={onSubmit} className="st-sheet">
        <span className="st-sheet__grab" aria-hidden />
        <div className="st-sheet__head">
          <div>
            <span className="st-cap">Brew done · {formatDuration(elapsedSeconds)}</span>
            <h2 id="quick-log-title">How was the cup?</h2>
          </div>
          <button
            type="button"
            className="st-icon-btn"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} aria-hidden />
          </button>
        </div>

        <input type="hidden" name="recipeId" value={recipe.id} />
        <input type="hidden" name="method" value={recipe.method} />
        <input type="hidden" name="doseGrams" value={recipe.doseGrams} />
        <input type="hidden" name="waterGrams" value={recipe.waterGrams} />
        <input type="hidden" name="temperatureCelsius" value={recipe.temperatureCelsius} />
        <input type="hidden" name="grindSetting" value={recipe.grindSetting || "—"} />
        <input type="hidden" name="brewTimeSeconds" value={Math.max(1, elapsedSeconds)} />
        <input type="hidden" name="visibility" value={defaultVisibility} />
        <input type="hidden" name="tastingNotes" value={tastingNotes} />

        <div className="st-sheet__body">
          <fieldset className="st-rating">
            <legend className="sr-only">Rating, 1 to 5</legend>
            <div className="st-rating__row">
              {scale.map((label, index) => (
                <label key={label} className="st-rating__item">
                  <input
                    type="radio"
                    name="rating"
                    value={index + 1}
                    checked={rating === index + 1}
                    onChange={() => setRating(index + 1)}
                    aria-label={`${index + 1} — ${label}`}
                    required
                  />
                  <span aria-hidden>{index + 1}</span>
                </label>
              ))}
            </div>
            <div className="st-rating__scale" aria-hidden>
              <span className="st-cap">Flat</span>
              <span className="st-cap">Stunning</span>
            </div>
          </fieldset>

          <fieldset className="st-chip-group">
            <legend className="st-cap">Taste</legend>
            <div>
              {tastes.map((taste) => (
                <button
                  key={taste}
                  type="button"
                  className="st-chip"
                  aria-pressed={picked.includes(taste)}
                  onClick={() =>
                    setPicked((current) =>
                      current.includes(taste)
                        ? current.filter((item) => item !== taste)
                        : [...current, taste]
                    )
                  }
                >
                  {taste}
                </button>
              ))}
            </div>
          </fieldset>

          {coffees.length > 1 ? (
            <div className="st-field">
              <label htmlFor="quick-coffee" className="st-cap">
                Coffee
              </label>
              <select
                id="quick-coffee"
                name="coffeeId"
                className="st-input"
                defaultValue={defaultCoffee}
              >
                {coffees.map((coffee) => (
                  <option key={coffee.id} value={coffee.id}>
                    {coffee.name} · {coffee.roaster}
                  </option>
                ))}
              </select>
            </div>
          ) : coffees.length === 1 ? (
            <>
              <input type="hidden" name="coffeeId" value={defaultCoffee} />
              <p className="st-muted text-sm">
                Coffee: {coffees[0].name} · {coffees[0].roaster}
              </p>
            </>
          ) : (
            <p className="st-muted text-sm">
              Add a coffee to save brews.{" "}
              <Link href="/coffees/new" className="st-link">
                Add coffee
              </Link>
            </p>
          )}

          <div className="st-field">
            <label htmlFor="quick-notes" className="st-cap">
              Notes
            </label>
            <textarea
              id="quick-notes"
              className="st-input"
              rows={2}
              maxLength={1000}
              placeholder="What would you change next time?"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </div>
          <Link href={detailsHref} className="st-link text-sm" onClick={onSubmit}>
            Add yield, pressure or photos instead
          </Link>
        </div>

        <div className="st-sheet__actions">
          <button
            type="button"
            className="st-btn st-btn--secondary"
            onClick={() => dialog.current?.close()}
          >
            Skip
          </button>
          <SaveButton
            disabled={!rating || coffees.length === 0}
            hint={coffees.length === 0 ? "Add a coffee first" : "Pick a score to save"}
          />
        </div>
      </form>
    </dialog>
  );
}

function SaveButton({ disabled, hint }: { disabled: boolean; hint: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className="st-btn st-btn--primary"
      disabled={disabled || pending}
      aria-busy={pending || undefined}
    >
      {pending ? (
        <Loader2 size={18} className="animate-spin" aria-hidden />
      ) : (
        <Check size={18} aria-hidden />
      )}
      {disabled && !pending ? hint : "Save to journal"}
    </button>
  );
}
