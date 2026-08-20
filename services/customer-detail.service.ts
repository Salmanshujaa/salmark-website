import { supabase } from "../lib/supabase";


export async function getCustomerDetails(
  id: string
) {

  const { data, error } = await supabase
    .from("customers")
    .select(`
      *,
      orders (
        id,
        status,
        created_at,
        order_items (
          quantity,
          price,
          products (
            model_number,
            name
          )
        )
      )
    `)
    .eq("id", id)
    .single();



  if (error) {
    throw error;
  }



  return data;

}