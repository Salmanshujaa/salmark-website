import ProductCard from "../../components/ProductCard";
import { getProducts } from "../../services/product.service";
import Link from "next/link";


interface Props {
  searchParams: Promise<{
    search?: string;
    page?: string;
  }>;
}


export default async function ProductsPage({
  searchParams,
}: Props) {


  const {
    search,
    page
  } =
  await searchParams;



  const currentPage =
    Number(page) || 1;



  const {
    products,
    total
  }
  =
  await getProducts(
    search,
    currentPage,
    50
  );



  const totalPages =
    Math.ceil(
      total / 50
    );





  return (

    <main className="max-w-7xl mx-auto p-10">


      <h1 className="text-3xl font-bold mb-2">
        Products
      </h1>




      {search && (

        <p className="text-gray-500 mb-8">

          Search results for:

          <strong>
            {" "}
            {search}
          </strong>

        </p>

      )}







      {products.length === 0 ? (

        <div className="text-center py-20">


          <h2 className="text-2xl font-bold">
            No products found
          </h2>



          <p className="text-gray-500 mt-3">
            Try another model number or keyword.
          </p>


        </div>


      ) : (


        <>


          <div className="
            grid
            grid-cols-1
            sm:grid-cols-2
            md:grid-cols-3
            lg:grid-cols-4
            gap-6
          ">


            {products.map(
              (product) => (


                <ProductCard
                  key={product.id}
                  product={product}
                />


              )
            )}


          </div>






          {/* Pagination */}


          <div className="
            flex
            justify-center
            items-center
            gap-4
            mt-10
          ">


            {currentPage > 1 && (

              <Link
                href={`/products?${search ? `search=${search}&` : ""}page=${currentPage - 1}`}
                className="
                  px-5
                  py-2
                  bg-black
                  text-white
                  rounded
                "
              >
                ← Previous
              </Link>

            )}






            <span className="font-medium">

              Page {currentPage} of {totalPages}

            </span>






            {currentPage < totalPages && (

              <Link
                href={`/products?${search ? `search=${search}&` : ""}page=${currentPage + 1}`}
                className="
                  px-5
                  py-2
                  bg-black
                  text-white
                  rounded
                "
              >
                Next →
              </Link>

            )}



          </div>



        </>


      )}




    </main>

  );

}