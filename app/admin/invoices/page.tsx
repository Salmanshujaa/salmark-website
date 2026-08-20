import Link from "next/link";
import { supabase } from "../../../lib/supabase";


async function getInvoices() {

  const { data, error } = await supabase
    .from("invoices")
    .select(`
      id,
      invoice_number,
      total,
      status,
      created_at,
      orders (
        id,
        customers (
          customer_name,
          company_name
        )
      )
    `)
    .order("id", {
      ascending: false,
    });



  if (error) {
    throw error;
  }



  return data;

}




export default async function AdminInvoicesPage() {


  const invoices = await getInvoices();



  return (

    <main className="max-w-7xl mx-auto p-10">


      <div className="flex justify-between items-center mb-8">


        <h1 className="text-3xl font-bold">
          Invoices
        </h1>


        <div className="bg-black text-white px-5 py-2 rounded-lg">
          Total: {invoices.length}
        </div>


      </div>





      {
        invoices.length === 0 ? (

          <div className="border rounded-xl p-8 text-center">

            <p className="text-gray-500">
              No invoices yet.
            </p>

          </div>


        ) : (


          <div className="space-y-5">


            {invoices.map((invoice:any)=>(


              <div
                key={invoice.id}
                className="border rounded-xl p-6 flex justify-between items-center"
              >


                <div>


                  <h2 className="text-xl font-bold">

                    {invoice.invoice_number}

                  </h2>



                  <p>
                    Customer:
                    {" "}
                    {invoice.orders?.customers?.customer_name || "N/A"}
                  </p>



                  <p className="text-gray-500">

                    Order #{invoice.orders?.id}

                  </p>


                </div>





                <div className="flex items-center gap-4">


                  <div>

                    <p className="font-bold">
                      ${invoice.total}
                    </p>

                    <span className="bg-gray-200 px-3 py-1 rounded">
                      {invoice.status}
                    </span>

                  </div>




                  <Link
                    href={`/admin/invoices/${invoice.id}`}
                    className="bg-black text-white px-5 py-2 rounded-lg"
                  >
                    View
                  </Link>



                </div>



              </div>


            ))}


          </div>


        )
      }



    </main>

  );

}