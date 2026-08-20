import Link from "next/link";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-100">


      {/* Sidebar Fixed */}
      <aside
        className="
          fixed
          left-0
          top-0
          h-screen
          w-64
          bg-black
          text-white
          p-6
          overflow-y-auto
        "
      >

        <h1 className="text-2xl font-bold mb-10">
          SALMARK
        </h1>



        <nav className="space-y-3">


          <Link
            href="/admin"
            className="block px-4 py-2 rounded hover:bg-gray-800"
          >
            📊 Dashboard
          </Link>



          <Link
            href="/admin/products"
            className="block px-4 py-2 rounded hover:bg-gray-800"
          >
            📦 Products
          </Link>



          <Link
            href="/admin/new"
            className="block px-4 py-2 rounded hover:bg-gray-800"
          >
            ➕ Add Product
          </Link>



          <Link
            href="/admin/import"
            className="block px-4 py-2 rounded hover:bg-gray-800"
          >
            📥 Import Products
          </Link>



          <Link
            href="/admin/categories"
            className="block px-4 py-2 rounded hover:bg-gray-800"
          >
            🗂 Categories
          </Link>



          <Link
            href="/admin/quotes"
            className="block px-4 py-2 rounded hover:bg-gray-800"
          >
            📩 Quotes
          </Link>



          <Link
            href="/admin/orders"
            className="block px-4 py-2 rounded hover:bg-gray-800"
          >
            🛒 Orders
          </Link>



          <Link
            href="/admin/invoices"
            className="block px-4 py-2 rounded hover:bg-gray-800"
          >
            🧾 Invoices
          </Link>



          <Link
            href="/admin/customers"
            className="block px-4 py-2 rounded hover:bg-gray-800"
          >
            👥 Customers
          </Link>




          <div className="border-t border-gray-700 my-6"></div>



          <Link
            href="/"
            className="block px-4 py-2 rounded hover:bg-gray-800"
          >
            🌍 View Website
          </Link>



        </nav>


      </aside>





      {/* Main Content */}
      <main
        className="
          ml-64
          min-h-screen
          p-8
        "
      >
        {children}
      </main>


    </div>
  );
}