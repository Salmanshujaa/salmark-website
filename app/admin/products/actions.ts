"use server";

import { supabase } from "../../../lib/supabase";
import { revalidatePath } from "next/cache";

export async function deleteProduct(id: number) {

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/products");
  revalidatePath("/");
}