import { supabase } from "../lib/supabase";


export async function getOrders() {

  const { data, error } = await supabase
    .from("orders")
    .select(`
      *,
      order_items (
        id,
        quantity,
        price,
        products (
          model_number,
          name
        )
      )
    `)
    .order("created_at", {
      ascending: false,
    });


  if (error) {
    throw error;
  }


  return data;
}