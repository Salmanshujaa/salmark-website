import { supabase } from "../lib/supabase";

export interface CustomerData {
  customer_name: string;
  company_name: string;
  country: string;
  whatsapp: string;
  email: string;
  notes: string;
}

export interface QuoteItemData {
  product_id: number;
  quantity: number;
  price: number;
}

export async function submitQuote(
  customer: CustomerData,
  items: QuoteItemData[]
) {
  const { data: quote, error } = await supabase
    .from("quotes")
    .insert({
      customer_name: customer.customer_name,
      company_name: customer.company_name,
      country: customer.country,
      whatsapp: customer.whatsapp,
      email: customer.email,
      notes: customer.notes,
    })
    .select()
    .single();

  if (error) throw error;

  const quoteItems = items.map((item) => ({
    quote_id: quote.id,
    product_id: item.product_id,
    quantity: item.quantity,
    price: item.price,
  }));

  const { error: itemsError } = await supabase
    .from("quote_items")
    .insert(quoteItems);

  if (itemsError) throw itemsError;

  return quote;
}