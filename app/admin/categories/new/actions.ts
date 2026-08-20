"use server";

import { supabase } from "../../../../lib/supabase";
import { revalidatePath } from "next/cache";

export async function createCategory(formData: FormData) {
  const name = formData.get("name") as string;

  const { error } = await supabase
    .from("categories")
    .insert([
      {
        name,
      },
    ]);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/categories");
}