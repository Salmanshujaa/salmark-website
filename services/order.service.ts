import { supabase } from "../lib/supabase";


export async function convertQuoteToOrder(
  quoteId: number
) {



  // Get quote

  const { data: quote, error: quoteError } =
    await supabase
      .from("quotes")
      .select(`
        *,
        order_id,
        quote_items (
          product_id,
          quantity,
          price
        )
      `)
      .eq("id", quoteId)
      .single();



  if (quoteError) {
    throw quoteError;
  }







  // Prevent duplicate conversion

  if (quote.order_id) {


    const { data: existingOrder, error } =
      await supabase
        .from("orders")
        .select("*")
        .eq("id", quote.order_id)
        .single();



    if (!error && existingOrder) {

      return existingOrder;

    }


  }









  let customerId: number | null = null;








  // Find customer by WhatsApp number

  if (quote.whatsapp) {


    const { data: existingCustomer } =
      await supabase
        .from("customers")
        .select("id")
        .eq(
          "whatsapp",
          quote.whatsapp
        )
        .maybeSingle();



    if (existingCustomer) {

      customerId = existingCustomer.id;

    }


  }









  // Create new customer if not exists

  if (!customerId) {



    const { data: newCustomer, error: customerError } =
      await supabase
        .from("customers")
        .insert({

          customer_name:
            quote.customer_name,

          company_name:
            quote.company_name || null,

          country:
            quote.country || null,

          whatsapp:
            quote.whatsapp,

          email:
            quote.email || null,

        })
        .select()
        .single();





    if (customerError) {
      throw customerError;
    }





    customerId =
      newCustomer.id;


  }









  // Link customer to quote

  const { error: quoteCustomerError } =
    await supabase
      .from("quotes")
      .update({

        customer_id:
          customerId

      })
      .eq(
        "id",
        quoteId
      );





  if (quoteCustomerError) {
    throw quoteCustomerError;
  }









  // Create order

  const { data: order, error: orderError } =
    await supabase
      .from("orders")
      .insert({

        quote_id:
          quote.id,

        customer_id:
          customerId,

        status:
          "pending",

        notes:
          quote.notes || null,

      })
      .select()
      .single();





  if (orderError) {
    throw orderError;
  }









  // Create order items

  const orderItems =
    quote.quote_items.map((item: any) => ({

      order_id:
        order.id,

      product_id:
        item.product_id,

      quantity:
        item.quantity,

      price:
        item.price,

    }));





  const { error: itemsError } =
    await supabase
      .from("order_items")
      .insert(orderItems);





  if (itemsError) {
    throw itemsError;
  }









  // Save order id and update quote status

  const { error: quoteUpdateError } =
    await supabase
      .from("quotes")
      .update({

        order_id:
          order.id,

        status:
          "approved",

      })
      .eq(
        "id",
        quoteId
      );





  if (quoteUpdateError) {
    throw quoteUpdateError;
  }









  return order;


}