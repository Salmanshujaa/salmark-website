export default function Footer() {
  return (
    <footer className="border-t mt-20 bg-white">
      <div className="max-w-7xl mx-auto px-6 py-10">

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          <div>
            <h2 className="text-2xl font-bold">
              SALMARK
            </h2>

            <p className="text-gray-600 mt-3">
              Global B2B Wholesale Platform for Jewelry & Accessories.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-3">
              Quick Links
            </h3>

            <ul className="space-y-2 text-gray-600">
              <li>Home</li>
              <li>Products</li>
              <li>Categories</li>
              <li>Contact</li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-3">
              Contact
            </h3>

            <p className="text-gray-600">
              Email:
            </p>

            <p className="text-gray-600">
              info@salmark.com
            </p>
          </div>

        </div>

        <div className="border-t mt-8 pt-6 text-center text-gray-500">
          © 2026 SALMARK. All Rights Reserved.
        </div>

      </div>
    </footer>
  );
}