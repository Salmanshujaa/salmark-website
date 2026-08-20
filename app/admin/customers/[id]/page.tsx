import { getCustomerDetails } from "../../../../services/customer-detail.service";


export default async function CustomerDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {


  const { id } = await params;

  const customer = await getCustomerDetails(id);



  return (

    <main className="max-w-6xl mx-auto p-10">


      <h1 className="text-3xl font-bold mb-8">
        Customer #{customer.id}
      </h1>





      <div className="border rounded-xl p-6 mb-8">


        <h2 className="text-xl font-bold mb-4">
          Customer Information
        </h2>


        <p>
          Name:
          {" "}
          {customer.customer_name}
        </p>


        <p>
          Company:
          {" "}
          {customer.company_name || "N/A"}
        </p>


        <p>
          Country:
          {" "}
          {customer.country}
        </p>


        <p>
          WhatsApp:
          {" "}
          {customer.whatsapp}
        </p>


        <p>
          Email:
          {" "}
          {customer.email}
        </p>


        <p>
          Joined:
          {" "}
          {new Date(customer.created_at).toLocaleDateString()}
        </p>


      </div>






      <div className="border rounded-xl p-6">


        <h2 className="text-xl font-bold mb-6">
          Customer Orders
        </h2>



        {
          customer.orders.length === 0 ? (

            <p className="text-gray-500">
              No orders yet.
            </p>


          ) : (


            <div className="space-y-6">


              {customer.orders.map((order:any)=>(


                <div
                  key={order.id}
                  className="border rounded-lg p-5"
                >


                  <div className="flex justify-between mb-4">


                    <h3 className="font-bold text-lg">
                      Order #{order.id}
                    </h3>


                    <span className="bg-gray-200 px-3 py-1 rounded">
                      {order.status}
                    </span>


                  </div>




                  <p className="text-sm text-gray-500 mb-4">

                    Date:
                    {" "}
                    {new Date(order.created_at).toLocaleDateString()}

                  </p>





                  <h4 className="font-bold mb-2">
                    Products
                  </h4>




                  {order.order_items.map((item:any)=>(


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
                        $
                        {item.price}
                      </span>


                    </div>


                  ))}



                </div>


              ))}


            </div>


          )
        }



      </div>



    </main>

  );

}