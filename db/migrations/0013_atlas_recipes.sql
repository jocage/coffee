ALTER TYPE "brew_method" ADD VALUE IF NOT EXISTS 'April';
--> statement-breakpoint
ALTER TYPE "brew_method" ADD VALUE IF NOT EXISTS 'OREA';
--> statement-breakpoint
ALTER TYPE "brew_method" ADD VALUE IF NOT EXISTS 'Timemore';
--> statement-breakpoint
ALTER TABLE "recipes" ADD COLUMN "source_recipe" jsonb;
