import { readFile, mkdir, writeFile } from "node:fs/promises";
import postgres from "postgres";
import { z } from "zod";
import { images } from "@/lib/data/images";

const sourceSchema = z
  .object({
    recipes: z
      .array(
        z
          .object({
            id: z.string(),
            title: z.string(),
            author: z.string(),
            brewer: z.string(),
            type: z.enum(["hot", "iced"]),
            coffeeG: z.number().positive(),
            brewWaterG: z.number().positive(),
            temperature: z.string(),
            grind: z.string(),
            filter: z.string(),
            drawdown: z.string(),
            notes: z.string().nullable(),
            coffeeMatch: z.string(),
            steps: z
              .array(
                z
                  .object({
                    when: z.string(),
                    addG: z.number().nullable(),
                    totalG: z.number().nonnegative().nullable(),
                    action: z.string(),
                    startSeconds: z.number().int().nonnegative().nullable(),
                    timingIsExact: z.boolean()
                  })
                  .passthrough()
              )
              .nonempty(),
            sources: z.array(z.object({ title: z.string(), url: z.url() }).passthrough())
          })
          .passthrough()
      )
      .nonempty()
  })
  .passthrough();

const methods: Record<string, string> = {
  "Origami M": "Origami",
  "Kalita Mino-yaki 185": "Kalita",
  "April Brewer plastic": "April",
  "Hario V60 NEO 02": "V60",
  "Hario V60 Switch": "Switch",
  "OREA O1": "OREA",
  "Timemore B75": "Timemore"
};

async function main() {
  const [email, replacementFile] = process.argv.slice(2);
  if (!email)
    throw new Error("Usage: pnpm db:import-atlas <owner-email> [JSON-file-of-mock-recipe-ids]");
  const atlas = sourceSchema.parse(
    JSON.parse(await readFile(new URL("./data/steep_recipes.json", import.meta.url), "utf8"))
  );
  if (new Set(atlas.recipes.map((r) => r.id)).size !== atlas.recipes.length)
    throw new Error("Duplicate source IDs");
  for (const recipe of atlas.recipes)
    if (!methods[recipe.brewer]) throw new Error(`Unknown brewer: ${recipe.brewer}`);
  const replaceIds = replacementFile
    ? z.array(z.string()).parse(JSON.parse(await readFile(replacementFile, "utf8")))
    : [];
  const sql = postgres(
    process.env.DATABASE_URL ?? "postgres://coffee:coffee@localhost:5432/coffee_journey",
    { max: 1 }
  );
  try {
    const owners =
      await sql`select u.id from "user" u join profiles p on p.user_id = u.id where u.email = ${email}`;
    if (owners.length !== 1) throw new Error("Expected exactly one existing user with a profile");
    const ownerId = owners[0].id as string;
    // Snapshot every affected table before changing any data. Keep it outside Git.
    const backup: Record<string, unknown> = {};
    for (const table of [
      "recipes",
      "recipe_steps",
      "recipe_gear_items",
      "brew_logs",
      "comments",
      "reactions",
      "saves",
      "collection_items",
      "content_reports"
    ]) {
      backup[table] = await sql`select * from ${sql(table)}`;
    }
    await mkdir(".local/backups", { recursive: true });
    const backupPath = `.local/backups/recipes-${Date.now()}.json`;
    await writeFile(backupPath, JSON.stringify(backup, null, 2), { mode: 0o600 });
    await sql.begin(async (tx) => {
      if (replaceIds.length) {
        // Delete only explicitly identified mocks, never every recipe of a user.
        for (const table of [
          "comments",
          "reactions",
          "saves",
          "collection_items",
          "content_reports"
        ]) {
          await tx`delete from ${tx(table)} where target_type = 'recipe' and target_id in ${tx(replaceIds)}`;
        }
        await tx`delete from recipes where id in ${tx(replaceIds)}`;
      }
      for (const recipe of atlas.recipes) {
        const id = `atlas:${ownerId}:${recipe.id}`;
        const description = [
          recipe.notes,
          recipe.coffeeMatch,
          `Filter: ${recipe.filter}`,
          recipe.ice ? `Ice: ${JSON.stringify(recipe.ice)}` : "",
          `Applicability: ${recipe.applicability}. Source status: ${recipe.sourceStatus}.`,
          recipe.editorialReviewRequired
            ? "Adapted/transferred recipe; editorial review required."
            : "",
          ...recipe.sources.map((source) => `${source.title}: ${source.url}`)
        ]
          .filter(Boolean)
          .join("\n\n");
        // Zero is an internal unavailable-value sentinel. Source strings are rendered verbatim;
        // atlas recipes use the manual guide rather than the automatic timer.
        const exactTemperature = /^(\d+)°C$/.exec(recipe.temperature);
        const exactTime = /^(\d+):(\d{2})$/.exec(recipe.drawdown);
        const values = {
          id,
          owner_id: ownerId,
          slug: `atlas-${recipe.id.toLowerCase()}`,
          title: recipe.title,
          subtitle: `${recipe.brewer} · ${recipe.type} · ${recipe.author}`,
          description,
          method: methods[recipe.brewer],
          visibility: "private",
          remix_policy: "with_credit",
          comment_policy: "disabled",
          cover_url: recipe.type === "iced" ? images.iced : images.dripper,
          dose_grams: recipe.coffeeG,
          water_grams: recipe.brewWaterG,
          ratio: recipe.brewWaterG / recipe.coffeeG,
          temperature_celsius: exactTemperature ? Number(exactTemperature[1]) : 0,
          grind_label: recipe.grind,
          total_time_seconds: exactTime ? Number(exactTime[1]) * 60 + Number(exactTime[2]) : 0,
          serving_style: recipe.type,
          source_recipe: tx.json(JSON.parse(JSON.stringify(recipe))),
          updated_at: new Date()
        };
        const inserted =
          await tx`insert into recipes ${tx(values)} on conflict (id) do nothing returning id`;
        if (!inserted.length) continue;
        await tx`delete from recipe_steps where recipe_id = ${id}`;
        for (const [position, step] of recipe.steps.entries()) {
          await tx`insert into recipe_steps ${tx({
            id: `${id}:step:${position}`,
            recipe_id: id,
            position,
            label: `Step ${position + 1}`,
            starts_at_seconds: step.startSeconds ?? 0,
            pour_grams: step.addG,
            cumulative_water_grams: step.totalG ?? 0,
            instruction: step.action,
            cue: step.when
          })}`;
        }
      }
    });
    console.log(
      `Imported ${atlas.recipes.length} private recipes; removed ${replaceIds.length} identified mocks. Backup: ${backupPath}`
    );
  } finally {
    await sql.end();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
