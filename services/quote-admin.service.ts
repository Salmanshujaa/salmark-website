import { supabase } from "../lib/supabase";


export async function getQuotes() {

  const { data, error } = await supabase
    .from("quotes")
    .select(`
      *,
      quote_items (
        id,
        quantity,
        price,
        products (
          id,
          model_number,
          name,
          image_url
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