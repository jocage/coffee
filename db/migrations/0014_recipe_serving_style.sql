CREATE TYPE "recipe_serving_style" AS ENUM ('hot', 'iced');
--> statement-breakpoint
ALTER TABLE "recipes" ADD COLUMN "serving_style" "recipe_serving_style";
--> statement-breakpoint
UPDATE "recipes"
SET "serving_style" = ("source_recipe" ->> 'type')::"recipe_serving_style"
WHERE "source_recipe" ->> 'type' IN ('hot', 'iced');
