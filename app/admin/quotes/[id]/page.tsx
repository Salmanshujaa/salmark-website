import { supabase } from "../../../../lib/supabase";
import ConvertOrderButton from "../../../../components/ConvertOrderButton";


async function getQuote(id: string) {

  const { data, error } = await supabase
    .from("quotes")
    .select(`
      *,
      order_id,
      quote_items (
        id,
        quantity,
        price,
        products (
          model_number,
          name,
          image_url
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





export default async function QuoteDetailsPage({

  params,

}: {

  params: Promise<{ id: string }>;

}) {


  const { id } = await params;


  const quote = await getQuote(id);


  const converted = !!quote.order_id;




  return (

    <main className="max-w-6xl mx-auto p-10">



      <div className="
        flex
        justify-between
        items-center
        mb-8
      ">



        <h1 className="text-3xl font-bold">

          Quote #{quote.id}

        </h1>





        <span className="
          bg-gray-200
          px-4
          py-2
          rounded-lg
        ">

          {quote.status}

        </span>



      </div>







      <div className="
        border
        rounded-xl
        p-6
        mb-8
      ">



        <h2 className="
          text-xl
          font-bold
          mb-4
        ">

          Customer Information

        </h2>





        <p>
          Name: {quote.customer_name}
        </p>



        <p>
          Company: {quote.company_name || "N/A"}
        </p>



        <p>
          Country: {quote.country}
        </p>



        <p>
          WhatsApp: +{quote.whatsapp}
        </p>



        <p>
          Email: {quote.email || "N/A"}
        </p>



        <p>
          Notes: {quote.notes || "No notes"}
        </p>



      </div>








      <div className="
        border
        rounded-xl
        p-6
      ">



        <h2 className="
          text-xl
          font-bold
          mb-4
        ">

          Requested Products

        </h2>





        {quote.quote_items.map((item:any)=>(


          <div

            key={item.id}

            className="
              flex
              justify-between
              items-center
              border-b
              py-4
            "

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

              Qty: {item.quantity}

            </div>





            <div>

              ${item.price}

            </div>




          </div>


        ))}





      </div>







      {
        converted ?



        (

          <div className="
            mt-8
            bg-green-100
            text-green-700
            p-4
            rounded-lg
            font-semibold
          ">

            ✅ This quote was converted to Order #{quote.order_id}

          </div>


        )



        :



        (

          <ConvertOrderButton

            quoteId={quote.id}

          />

        )


      }






    </main>

  );

}