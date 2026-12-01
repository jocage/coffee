import type { Recipe } from "@/lib/domain";

export type BrewRecipeOption = Pick<
  Recipe,
  | "id"
  | "title"
  | "subtitle"
  | "method"
  | "doseGrams"
  | "waterGrams"
  | "temperatureCelsius"
  | "totalTimeSeconds"
> & {
  authorName: string;
  coffeeId: string | null;
  grindSetting: string | null;
};
