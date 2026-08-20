import { supabase } from "../lib/supabase";


export async function getDashboardStats() {

  const { count: productsCount, error: productsError } =
    await supabase
      .from("products")
      .select("*", {
        count: "exact",
        head: true,
      });


  if (productsError) {
    throw productsError;
  }




  const { count: quotesCount, error: quotesError } =
    await supabase
      .from("quotes")
      .select("*", {
        count: "exact",
        head: true,
      });


  if (quotesError) {
    throw quotesError;
  }




  const { count: ordersCount, error: ordersError } =
    await supabase
      .from("orders")
      .select("*", {
        count: "exact",
        head: true,
      });


  if (ordersError) {
    throw ordersError;
  }




  return {
    products: productsCount || 0,
    quotes: quotesCount || 0,
    orders: ordersCount || 0,
  };

}