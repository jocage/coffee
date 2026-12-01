import { z } from "zod";
import { brewMethodSchema, visibilitySchema } from "@/lib/validators/recipes";

const optionalIdSchema = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().min(1).optional()
);

export const brewLogInputSchema = z
  .object({
    recipeId: optionalIdSchema,
    coffeeId: optionalIdSchema,
    method: brewMethodSchema.default("V60"),
    doseGrams: z.coerce.number().positive("Enter the coffee dose."),
    waterGrams: z.coerce.number().positive("Enter the amount of water."),
    outputGrams: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.coerce.number().positive().optional()
    ),
    temperatureCelsius: z.coerce
      .number()
      .int()
      .min(50, "Enter a temperature between 50 and 100 °C.")
      .max(100, "Enter a temperature between 50 and 100 °C."),
    grindSetting: z.string().trim().max(200, "Use 200 characters or fewer for the grind setting."),
    brewTimeSeconds: z.coerce.number().int().positive("Enter the brew time in seconds."),
    pressureBars: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.coerce.number().positive().max(20).optional()
    ),
    rating: z.coerce.number().int().min(1).max(5),
    tastingNotes: z.string().trim().max(1200),
    visibility: visibilitySchema
  })
  .refine((input) => input.coffeeId, {
    path: ["coffeeId"],
    message: "Choose coffee"
  });
