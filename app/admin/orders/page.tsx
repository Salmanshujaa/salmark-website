import Link from "next/link";
import { supabase } from "../../../lib/supabase";



async function getOrders() {


  const { data, error } = await supabase
    .from("orders")
    .select(`
      id,
      status,
      created_at,
      customers (
        customer_name,
        company_name,
        country,
        whatsapp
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






export default async function AdminOrdersPage() {


  const orders = await getOrders();





  return (


    <main className="max-w-7xl mx-auto p-10">



      <div className="
        flex
        justify-between
        items-center
        mb-8
      ">


        <h1 className="text-3xl font-bold">
          Orders
        </h1>



        <div className="
          bg-black
          text-white
          px-5
          py-2
          rounded-lg
        ">

          Total: {orders.length}

        </div>


      </div>







      {
        orders.length === 0 ?



        (

          <div className="
            border
            rounded-xl
            p-8
            text-center
          ">

            No orders yet.

          </div>

        )



        :



        (


        <div className="space-y-5">



          {
            orders.map((order:any)=>(



              <div

                key={order.id}

                className="
                border
                rounded-xl
                p-6
                flex
                justify-between
                items-center
                "

              >





                <div>


                  <h2 className="text-xl font-bold">

                    Order #{order.id}

                  </h2>




                  <p>

                    {order.customers?.customer_name}

                  </p>




                  <p className="text-gray-500">

                    {order.customers?.country}

                  </p>




                  {
                    order.customers?.whatsapp &&

                    <p className="text-gray-500">

                      +{order.customers.whatsapp}

                    </p>

                  }




                </div>








                <div className="flex items-center gap-3">





                  <span className="
                    bg-gray-200
                    px-4
                    py-2
                    rounded-lg
                  ">

                    {order.status}

                  </span>







                  {
                    order.customers?.whatsapp &&


                   <a

  href={
    `https://wa.me/${order.customers.whatsapp}?text=` +
    encodeURIComponent(
      `Hello ${order.customers.customer_name},

This is SALMARK Wholesale Jewelry.

We received your order #${order.id}.

We will contact you shortly.

Thank you.`
    )
  }

  target="_blank"

  className="
  bg-green-600
  text-white
  px-5
  py-2
  rounded-lg
  "

>
  WhatsApp
</a>

                  }








                  <Link

                    href={`/admin/orders/${order.id}`}

                    className="
                    bg-black
                    text-white
                    px-5
                    py-2
                    rounded-lg
                    "

                  >

                    View

                  </Link>





                </div>





              </div>



            ))

          }





        </div>


        )

      }





    </main>


  );

}