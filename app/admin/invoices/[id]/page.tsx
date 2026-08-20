import { supabase } from "../../../../lib/supabase";
import InvoiceExportButtons from "../../../../components/InvoiceExportButtons";


async function getInvoice(id: string) {

  const { data, error } = await supabase
    .from("invoices")
    .select(`
      *,
      orders (
        id,
        customers (
          customer_name,
          company_name,
          country,
          whatsapp,
          email
        )
      ),
      invoice_items (
        id,
        quantity,
        price,
        products (
          model_number,
          name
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







export default async function InvoiceDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {


  const { id } = await params;

  const invoice = await getInvoice(id);





  return (

    <main className="max-w-6xl mx-auto p-10">





      <div className="flex justify-between items-center mb-8">


        <h1 className="text-3xl font-bold">
          Invoice {invoice.invoice_number}
        </h1>



        <span className="bg-gray-200 px-4 py-2 rounded-lg">
          {invoice.status}
        </span>



      </div>









      <div className="border rounded-xl p-6 mb-8">


        <h2 className="text-xl font-bold mb-4">
          Customer Information
        </h2>



        <p>
          Name:
          {" "}
          {invoice.orders?.customers?.customer_name}
        </p>



        <p>
          Company:
          {" "}
          {invoice.orders?.customers?.company_name || "N/A"}
        </p>



        <p>
          Country:
          {" "}
          {invoice.orders?.customers?.country}
        </p>



        <p>
          WhatsApp:
          {" "}
          {invoice.orders?.customers?.whatsapp}
        </p>



        <p>
          Email:
          {" "}
          {invoice.orders?.customers?.email}
        </p>



      </div>









      <div className="border rounded-xl p-6">


        <h2 className="text-xl font-bold mb-5">
          Invoice Items
        </h2>





        {invoice.invoice_items.map((item:any)=>(


          <div
            key={item.id}
            className="flex justify-between border-b py-4"
          >


            <div>

              <p className="font-bold">
                {item.products?.model_number}
              </p>



              <p>
                {item.products?.name}
              </p>


            </div>





            <div>
              Qty:
              {" "}
              {item.quantity}
            </div>




            <div>
              $
              {item.price}
            </div>



          </div>


        ))}








        <div className="mt-6 space-y-2 text-right">



          <p>
            Subtotal:
            {" "}
            ${invoice.subtotal}
          </p>




          <p>
            Shipping:
            {" "}
            ${invoice.shipping_cost}
          </p>





          <p className="text-xl font-bold">
            Total:
            {" "}
            ${invoice.total}
          </p>



        </div>



      </div>








      <InvoiceExportButtons
        invoiceId={invoice.id}
      />





      <button
        className="mt-6 bg-black text-white px-8 py-3 rounded-lg"
      >
        🖨 Print Invoice
      </button>





    </main>

  );

}