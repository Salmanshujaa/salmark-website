import Link from "next/link";
import { getProducts } from "../../../services/product.service";
import DeleteButton from "../../../components/DeleteButton";


interface PageProps {
  searchParams: Promise<{
    search?: string;
    page?: string;
  }>;
}



function Pagination({
  currentPage,
  totalPages,
  search,
}: {
  currentPage:number;
  totalPages:number;
  search?:string;
}) {


  const createUrl = (page:number) =>
    `/admin/products?page=${page}${search ? `&search=${search}` : ""}`;



  return (

    <div className="flex flex-col gap-4 my-8">


      <div className="flex justify-center items-center gap-2 flex-wrap">


        {
          currentPage > 1 && (

            <Link
              href={createUrl(currentPage - 1)}
              className="px-4 py-2 border rounded"
            >
              Previous
            </Link>

          )
        }





        {
          Array.from(
            {length: totalPages},
            (_,i)=>i+1
          )
          .filter(page=>{


            return (
              page <= 5 ||
              page === totalPages ||
              Math.abs(page-currentPage)<=1
            );


          })
          .map((page,index,arr)=>(


            <span key={page}>


              {
                index > 0 &&
                page - arr[index-1] > 1 &&
                (
                  <span className="px-2">
                    ...
                  </span>
                )
              }



              <Link

                href={createUrl(page)}

                className={`
                  px-4
                  py-2
                  border
                  rounded
                  ${
                    page === currentPage
                    ?
                    "bg-black text-white"
                    :
                    ""
                  }
                `}

              >

                {page}

              </Link>


            </span>


          ))

        }







        {
          currentPage < totalPages && (


            <Link

              href={createUrl(currentPage + 1)}

              className="px-4 py-2 border rounded"

            >

              Next

            </Link>


          )
        }



      </div>








      <form
        action="/admin/products"
        method="GET"
        className="flex justify-center gap-2"
      >


        {
          search && (

            <input
              type="hidden"
              name="search"
              value={search}
            />

          )
        }



        <input

          type="number"

          name="page"

          min="1"

          max={totalPages}

          placeholder={`Go to page (1-${totalPages})`}

          className="
            border
            rounded
            px-4
            py-2
            w-60
          "

        />



        <button

          type="submit"

          className="
            bg-black
            text-white
            px-5
            py-2
            rounded
          "

        >

          Go

        </button>



      </form>



    </div>

  );

}









export default async function AdminProductsPage({
  searchParams,
}:PageProps){


  const {
    search,
    page
  } = await searchParams;



  const currentPage =
    Number(page) || 1;



  const result =
    await getProducts(
      search,
      currentPage,
      50
    );



  const products =
    result.products;



  const total =
    result.total;



  const totalPages =
    Math.ceil(total / 50);





  return (

    <main className="max-w-7xl mx-auto p-10">


      <div className="flex justify-between items-center mb-8">


        <div>

          <h1 className="text-4xl font-bold">
            Products
          </h1>


          <p className="text-gray-500 mt-1">
            Total Products: {total}
          </p>

        </div>



        <div className="flex gap-3">


          <Link
            href="/admin/products/import"
            className="bg-green-600 text-white px-5 py-3 rounded"
          >
            Import Excel
          </Link>



          <Link
            href="/admin/new"
            className="bg-black text-white px-5 py-3 rounded"
          >
            + Add Product
          </Link>


        </div>


      </div>





      <form
        action="/admin/products"
        method="GET"
        className="mb-6"
      >

        <input

          name="search"

          defaultValue={search}

          placeholder="Search by model, name or category..."

          className="w-full border rounded-lg p-3"

        />

      </form>





      {/* TOP PAGINATION */}

      {
        totalPages > 1 &&
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          search={search}
        />
      }






      <div className="overflow-x-auto border rounded-lg">


        <table className="w-full">


          <thead className="bg-gray-100">

            <tr>

              <th className="p-3 border">
                Image
              </th>


              <th className="p-3 border">
                Model
              </th>


              <th className="p-3 border">
                Name
              </th>


              <th className="p-3 border">
                Category
              </th>


              <th className="p-3 border">
                Price
              </th>


              <th className="p-3 border">
                Actions
              </th>


            </tr>


          </thead>



          <tbody>


          {
            products.map((product:any)=>(


              <tr
                key={product.id}
                className="hover:bg-gray-50"
              >


                <td className="border p-3">


                  {
                    product.image_url ?

                    <img
                      src={product.image_url}
                      className="w-16 h-16 object-cover rounded"
                      alt={product.name}
                    />

                    :

                    "No Image"

                  }


                </td>



                <td className="border p-3">
                  {product.model_number}
                </td>



                <td className="border p-3">
                  {product.name}
                </td>



                <td className="border p-3">
                  {product.category}
                </td>



                <td className="border p-3">
                  ${product.price}
                </td>



                <td className="border p-3">


                  <div className="flex gap-2">


                    <Link
                      href={`/admin/edit/${product.id}`}
                      className="bg-blue-500 text-white px-3 py-1 rounded"
                    >
                      Edit
                    </Link>



                    <DeleteButton id={product.id}/>


                  </div>


                </td>


              </tr>


            ))

          }


          </tbody>


        </table>


      </div>





      {/* BOTTOM PAGINATION */}

      {
        totalPages > 1 &&
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          search={search}
        />
      }



    </main>

  );

}