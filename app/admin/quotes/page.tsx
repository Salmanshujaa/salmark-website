import Link from "next/link";
import { getQuotes } from "../../../services/quote-admin.service";


export default async function AdminQuotesPage() {

  const quotes = await getQuotes();


  return (
    <main className="max-w-7xl mx-auto p-10">

      <h1 className="text-3xl font-bold mb-8">
        Quote Requests
      </h1>


      <div className="space-y-6">


        {quotes.map((quote:any)=>(

          <div
            key={quote.id}
            className="border rounded-xl p-6"
          >


            <div className="flex justify-between">


              <div>

                <h2 className="text-xl font-bold">
                  #{quote.id} - {quote.customer_name}
                </h2>


                <p>
                  Company:
                  {" "}
                  {quote.company_name || "N/A"}
                </p>


                <p>
                  Country:
                  {" "}
                  {quote.country}
                </p>


                <p>
                  WhatsApp:
                  {" "}
                  {quote.whatsapp}
                </p>


              </div>



              <div className="text-right">


                <span className="bg-gray-200 px-4 py-2 rounded-lg">
                  {quote.status}
                </span>


                <div className="mt-5">

                  <Link
                    href={`/admin/quotes/${quote.id}`}
                    className="bg-black text-white px-5 py-2 rounded-lg hover:bg-gray-800"
                  >
                    View Details
                  </Link>

                </div>


              </div>


            </div>



            <hr className="my-5"/>



            <h3 className="font-bold mb-3">
              Products
            </h3>



            {quote.quote_items.map((item:any)=>(

              <div
                key={item.id}
                className="flex justify-between border-b py-2"
              >


                <span>
                  {item.products?.model_number}
                  {" "}
                  {item.products?.name}
                </span>



                <span>
                  Qty:
                  {" "}
                  {item.quantity}
                </span>



                <span>
                  ${item.price}
                </span>


              </div>

            ))}



          </div>

        ))}


      </div>


    </main>
  );
}