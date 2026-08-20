import { supabase } from "../../../../lib/supabase";
import OrderStatusButton from "../../../../components/OrderStatusButton";
import GenerateInvoiceButton from "../../../../components/GenerateInvoiceButton";


async function getOrder(id: string) {

  const { data, error } = await supabase
    .from("orders")
    .select(`
      *,
      customers (
        customer_name,
        company_name,
        country,
        whatsapp,
        email
      ),
      order_items (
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




export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {


  const { id } = await params;


  const order = await getOrder(id);



  return (

    <main className="max-w-6xl mx-auto p-10">



      <div className="flex justify-between items-center mb-8">


        <h1 className="text-3xl font-bold">
          Order #{order.id}
        </h1>


        <span className="bg-gray-200 px-4 py-2 rounded-lg">
          {order.status}
        </span>


      </div>





      <div className="border rounded-xl p-6 mb-8">


        <h2 className="text-xl font-bold mb-4">
          Customer Information
        </h2>


        <p>
          Name:
          {" "}
          {order.customers?.customer_name || "N/A"}
        </p>


        <p>
          Company:
          {" "}
          {order.customers?.company_name || "N/A"}
        </p>


        <p>
          Country:
          {" "}
          {order.customers?.country || "N/A"}
        </p>


        <p>
          WhatsApp:
          {" "}
          +{order.customers?.whatsapp || "N/A"}
        </p>


        <p>
          Email:
          {" "}
          {order.customers?.email || "N/A"}
        </p>


        <p>
          Notes:
          {" "}
          {order.notes || "No notes"}
        </p>


      </div>






      <div className="border rounded-xl p-6">


        <h2 className="text-xl font-bold mb-4">
          Order Products
        </h2>



        {order.order_items.map((item:any)=>(


          <div
            key={item.id}
            className="flex justify-between items-center border-b py-4"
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






      <OrderStatusButton
        orderId={order.id}
        currentStatus={order.status}
      />





      <GenerateInvoiceButton
        orderId={order.id}
      />



    </main>

  );

}