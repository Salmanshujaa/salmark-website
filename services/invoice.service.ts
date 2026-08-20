import { supabase } from "../lib/supabase";


export async function createInvoiceFromOrder(
  orderId: number
) {


  // Get order with items

  const { data: order, error: orderError } =
    await supabase
      .from("orders")
      .select(`
        *,
        order_items (
          product_id,
          quantity,
          price
        )
      `)
      .eq("id", orderId)
      .single();



  if (orderError) {
    throw orderError;
  }






  // Calculate subtotal

  const subtotal =
    order.order_items.reduce(
      (sum:any, item:any) =>
        sum + (item.quantity * item.price),
      0
    );






  // Create invoice

  const invoiceNumber =
    `INV-${Date.now()}`;



  const { data: invoice, error: invoiceError } =
    await supabase
      .from("invoices")
      .insert({

        order_id: order.id,

        invoice_number: invoiceNumber,

        subtotal,

        shipping_cost: 0,

        total: subtotal,

        status: "unpaid",

      })
      .select()
      .single();




  if (invoiceError) {
    throw invoiceError;
  }








  // Create invoice items

  const invoiceItems =
    order.order_items.map((item:any)=>({

      invoice_id: invoice.id,

      product_id: item.product_id,

      quantity: item.quantity,

      price: item.price,

    }));





  const { error: itemsError } =
    await supabase
      .from("invoice_items")
      .insert(invoiceItems);




  if (itemsError) {
    throw itemsError;
  }






  return invoice;

}