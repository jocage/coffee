"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { brewLogInputSchema } from "@/lib/validators/brews";
import { createBrewLogInDb, deleteBrewLogInDb, updateBrewLogInDb } from "@/lib/data/repositories";
import { formDataToObject } from "@/lib/server-actions/result";

type BrewLogInput = Parameters<typeof createBrewLogInDb>[0];

export async function submitBrewLogAction(
  _previousError: string | null,
  formData: FormData
): Promise<string | null> {
  const parsed = brewLogInputSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) {
    return parsed.error.issues[0]?.message ?? "Check your brew details and try again.";
  }

  const id = String(formData.get("id") ?? "");
  try {
    await persistBrewLog(parsed.data, id);
  } catch (error) {
    console.error("Could not save brew log", error);
    return "Could not save this brew. Your entries are still here. Try again.";
  }
  finishBrewLog(id);
}

export async function saveBrewLogAction(formData: FormData): Promise<void> {
  const parsed = brewLogInputSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) {
    throw new Error("Brew log could not be saved");
  }

  await persistBrewLog(parsed.data);
  finishBrewLog();
}

async function persistBrewLog(input: BrewLogInput, id?: string) {
  return id ? updateBrewLogInDb({ id, ...input }) : createBrewLogInDb(input);
}

function finishBrewLog(id?: string): never {
  revalidatePath("/brews");
  revalidatePath("/home");
  if (id) {
    revalidatePath(`/brews/${id}/edit`);
    redirect("/brews");
  }

  revalidatePath("/notifications");
  revalidatePath("/community");
  redirect("/brews?saved=1");
}

export async function deleteBrewLogAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");

  if (!id) {
    throw new Error("Brew log could not be deleted");
  }

  await deleteBrewLogInDb(id);
  revalidatePath("/brews");
  revalidatePath("/home");
  redirect("/brews");
}
