import Link from "next/link";
import { supabase } from "../../lib/supabase";
import DashboardCharts from "../../components/DashboardCharts";



async function getStats() {

  const [
    products,
    orders,
    customers,
    invoices
  ] = await Promise.all([


    supabase
      .from("products")
      .select("id", { count: "exact", head: true }),



    supabase
      .from("orders")
      .select("id", { count: "exact", head: true }),



    supabase
      .from("customers")
      .select("id", { count: "exact", head: true }),



    supabase
      .from("invoices")
      .select("id,total")

  ]);



  const totalSales =
    invoices.data?.reduce(
      (sum:any, invoice:any) =>
        sum + Number(invoice.total || 0),
      0
    ) || 0;



  return {

    products: products.count || 0,

    orders: orders.count || 0,

    customers: customers.count || 0,

    invoices: invoices.data?.length || 0,

    sales: totalSales

  };

}







async function getRecentOrders() {


  const { data, error } = await supabase
    .from("orders")
    .select(`
      id,
      status,
      created_at,
      customers (
        customer_name,
        country
      )
    `)
    .order("id", {
      ascending: false,
    })
    .limit(10);



  if (error) {

    throw error;

  }



  return data || [];

}







async function getAllOrders() {


  const { data, error } = await supabase
    .from("orders")
    .select(`
      id,
      status
    `);



  if(error){

    throw error;

  }



  return data || [];

}









export default async function AdminPage() {



  const stats = await getStats();

  const recentOrders = await getRecentOrders();

  const allOrders = await getAllOrders();






  return (

    <main className="max-w-7xl mx-auto p-10">





      <h1 className="text-4xl font-bold mb-8">
        SALMARK Admin Dashboard
      </h1>








      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">



        <Link
          href="/admin/products"
          className="border rounded-xl p-6 shadow"
        >

          <h2 className="font-bold text-xl">
            📦 Products
          </h2>

          <p className="text-3xl mt-4">
            {stats.products}
          </p>

        </Link>






        <Link
          href="/admin/orders"
          className="border rounded-xl p-6 shadow"
        >

          <h2 className="font-bold text-xl">
            🛒 Orders
          </h2>

          <p className="text-3xl mt-4">
            {stats.orders}
          </p>

        </Link>






        <Link
          href="/admin/customers"
          className="border rounded-xl p-6 shadow"
        >

          <h2 className="font-bold text-xl">
            👥 Customers
          </h2>


          <p className="text-3xl mt-4">
            {stats.customers}
          </p>


        </Link>







        <Link
          href="/admin/invoices"
          className="border rounded-xl p-6 shadow"
        >

          <h2 className="font-bold text-xl">
            🧾 Invoices
          </h2>


          <p className="text-3xl mt-4">
            {stats.invoices}
          </p>


        </Link>







        <div className="border rounded-xl p-6 shadow">

          <h2 className="font-bold text-xl">
            💰 Sales
          </h2>


          <p className="text-3xl mt-4">
            ${stats.sales}
          </p>


        </div>



      </div>









      <DashboardCharts
        orders={allOrders}
      />









      <div className="mt-10 border rounded-xl p-6">


        <h2 className="text-2xl font-bold mb-6">
          Recent Orders
        </h2>





        {
          recentOrders.length === 0 ? (


            <p className="text-gray-500">
              No orders yet.
            </p>



          ) : (


            <div className="space-y-5">



              {recentOrders.map((order:any)=>(


                <div
                  key={order.id}
                  className="flex justify-between items-center border-b pb-4"
                >



                  <div>


                    <p className="font-bold">
                      Order #{order.id}
                    </p>



                    <p>
                      {order.customers?.customer_name || "Unknown"}
                    </p>



                    <p className="text-gray-500">
                      {order.customers?.country || "N/A"}
                    </p>


                  </div>






                  <div className="flex items-center gap-5">



                    <div className="text-right">


                      <span className="bg-gray-200 px-3 py-1 rounded">
                        {order.status}
                      </span>



                      <p className="text-sm text-gray-500 mt-2">
                        {new Date(order.created_at).toLocaleDateString()}
                      </p>



                    </div>






                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="bg-black text-white px-4 py-2 rounded-lg"
                    >
                      View
                    </Link>




                  </div>



                </div>



              ))}



            </div>



          )
        }



      </div>







    </main>

  );

}