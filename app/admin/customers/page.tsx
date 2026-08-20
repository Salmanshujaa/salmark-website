import Link from "next/link";
import { getCustomers } from "../../../services/customer.service";

export default async function AdminCustomersPage() {
  const customers = await getCustomers();

  return (
    <main className="max-w-7xl mx-auto p-10">

      <div className="flex justify-between items-center mb-8">

        <h1 className="text-3xl font-bold">
          Customers
        </h1>

        <div className="bg-black text-white px-5 py-2 rounded-lg">
          Total: {customers.length}
        </div>

      </div>


      {customers.length === 0 ? (

        <div className="border rounded-xl p-8 text-center">
          <p className="text-gray-500">
            No customers yet.
          </p>
        </div>

      ) : (

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">


          {customers.map((customer: any) => (

            <div
              key={customer.id}
              className="border rounded-xl p-6 shadow-sm"
            >


              <h2 className="text-xl font-bold">
                {customer.customer_name}
              </h2>


              <p className="text-gray-500 mt-2">
                {customer.company_name || "No Company"}
              </p>



              <div className="mt-4 space-y-2">


                <p>
                  🌍 {customer.country}
                </p>


                <p>
                  📱 {customer.whatsapp}
                </p>


                <p>
                  ✉️ {customer.email}
                </p>


              </div>



              <div className="mt-5 text-sm text-gray-500">

                Joined:
                {" "}
                {new Date(customer.created_at).toLocaleDateString()}

              </div>



              <Link
                href={`/admin/customers/${customer.id}`}
                className="inline-block mt-5 bg-black text-white px-5 py-2 rounded-lg hover:bg-gray-800"
              >
                View Customer
              </Link>



            </div>


          ))}


        </div>

      )}


    </main>
  );
}