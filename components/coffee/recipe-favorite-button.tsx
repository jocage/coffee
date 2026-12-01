import { Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setRecipeFavoriteAction } from "@/lib/server-actions/recipes";

export function RecipeFavoriteButton({
  id,
  title,
  favorite,
  returnTo = "/recipes?view=saved"
}: {
  id: string;
  title: string;
  favorite: boolean;
  returnTo?: string;
}) {
  const label = favorite ? "Remove from favorites" : "Add to favorites";
  return (
    <form action={setRecipeFavoriteAction.bind(null, returnTo)}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="favorite" value={favorite ? "0" : "1"} />
      <Button
        type="submit"
        variant="secondary"
        aria-label={`${label}: ${title}`}
        icon={<Bookmark size={16} fill={favorite ? "currentColor" : "none"} aria-hidden />}
      >
        {label}
      </Button>
    </form>
  );
}
