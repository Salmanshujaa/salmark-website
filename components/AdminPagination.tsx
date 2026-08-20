import Link from "next/link";


export default function AdminPagination({
  currentPage,
  totalPages,
  search,
}: {
  currentPage:number;
  totalPages:number;
  search?:string;
}) {


  function createUrl(page:number){

    return `/admin/products?page=${page}${
      search
      ? `&search=${search}`
      : ""
    }`;

  }



  return (

    <div className="flex justify-center items-center gap-2 my-6">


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
          {
            length: totalPages
          },
          (_,i)=>i+1
        )
        .slice(
          Math.max(0,currentPage-3),
          Math.min(
            totalPages,
            currentPage+2
          )
        )
        .map(page=>(


          <Link

            key={page}

            href={createUrl(page)}

            className={`
              px-4 py-2 border rounded
              ${
                page === currentPage
                ? "bg-black text-white"
                : ""
              }
            `}

          >

            {page}

          </Link>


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

  );

}