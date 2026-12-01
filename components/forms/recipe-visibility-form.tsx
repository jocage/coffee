"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import type { Visibility } from "@/lib/domain";
import { setRecipeVisibilityAction } from "@/lib/server-actions/recipes";

export function RecipeVisibilityForm({ id, visibility }: { id: string; visibility: Visibility }) {
  const [saved, action, pending] = useActionState(setRecipeVisibilityAction.bind(null, id), null);
  const currentVisibility = saved ?? visibility;

  return (
    <form action={action} className="mb-5 flex flex-wrap items-center gap-2">
      <Select
        key={currentVisibility}
        name="visibility"
        aria-label="Recipe visibility"
        className="w-auto"
        defaultValue={currentVisibility}
      >
        <option value="private">Private</option>
        <option value="public">Public</option>
        <option value="followers">Followers</option>
        <option value="unlisted">Unlisted</option>
      </Select>
      <Button type="submit" variant="secondary" disabled={pending}>
        {pending ? "Saving…" : "Save visibility"}
      </Button>
      <p role="status" className="text-sm text-[var(--text-muted)]">
        Owner view · {currentVisibility}
      </p>
    </form>
  );
}
