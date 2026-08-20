"use client";

import Link from "next/link";


export default function SimilarProducts({
  products,
}:{
  products:any[];
}){


  if(!products || products.length === 0){

    return null;

  }





  return (

    <section className="mt-16">


      <h2 className="text-2xl font-bold mb-6">

        You May Also Like

      </h2>





      <div
        className="
        grid
        grid-cols-2
        md:grid-cols-4
        gap-6
        "
      >


        {
          products.map((product)=>(


            <Link

              key={product.id}

              href={`/products/${product.id}`}

              className="
              border
              rounded-2xl
              overflow-hidden
              hover:shadow-lg
              transition
              "

            >



              <img

                src={
                  product.image_url ||
                  "/placeholder.png"
                }

                alt={
                  product.name
                }

                className="
                w-full
                h-48
                object-cover
                "
              />





              <div className="p-4">


                <p className="text-sm text-gray-500">

                  {product.category}

                </p>




                <h3 className="font-semibold mt-1 line-clamp-2">

                  {product.name}

                </h3>





                <p className="text-sm mt-2">

                  Model:

                  {" "}

                  <span className="font-semibold">

                    {product.model_number}

                  </span>

                </p>





                <p className="font-bold mt-3">

                  ${product.price}

                </p>



              </div>




            </Link>


          ))
        }


      </div>


    </section>

  );


}