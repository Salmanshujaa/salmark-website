"use client";

import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";


export default function ProductSlider({

  products,

}: {

  products: any[];

}) {


  const [start, setStart] = useState(0);



  useEffect(() => {


    if (products.length <= 4) return;


    const timer = setInterval(() => {


      setStart((prev) => {


        if (prev + 4 >= products.length) {

          return 0;

        }


        return prev + 1;


      });


    }, 4000);


    return () => clearInterval(timer);


  }, [products]);



  if (!products || products.length === 0) {

    return null;

  }



  const visibleProducts =

    products.length <= 4

      ?

      products

      :

      [

        ...products,

        ...products

      ]

        .slice(

          start,

          start + 4

        );



  function next() {


    setStart((prev) => {


      if (prev + 4 >= products.length) {

        return 0;

      }


      return prev + 1;


    });


  }



  function previous() {


    setStart((prev) => {


      if (prev === 0) {

        return Math.max(0, products.length - 4);

      }


      return prev - 1;


    });


  }



  return (

    <div className="relative">


      {

        products.length > 4 && (


          <>


            <button

              onClick={previous}

              aria-label="Previous products"

              className="
                absolute
                left-1
                sm:left-2
                top-1/2
                -translate-y-1/2
                z-10
                bg-white
                border
                rounded-full
                w-8
                h-8
                sm:w-10
                sm:h-10
                shadow
                flex
                items-center
                justify-center
              "

            >

              ←

            </button>



            <button

              onClick={next}

              aria-label="Next products"

              className="
                absolute
                right-1
                sm:right-2
                top-1/2
                -translate-y-1/2
                z-10
                bg-white
                border
                rounded-full
                w-8
                h-8
                sm:w-10
                sm:h-10
                shadow
                flex
                items-center
                justify-center
              "

            >

              →

            </button>


          </>


        )

      }



      <div

        className="
          grid
          grid-cols-2
          sm:grid-cols-2
          md:grid-cols-3
          lg:grid-cols-4
          gap-3
          sm:gap-5
          lg:gap-6
        "

      >


        {

          visibleProducts.map(

            (product: any) => (


              <ProductCard

                key={`${product.id}-${start}`}

                product={product}

              />


            )

          )

        }


      </div>


    </div>


  );


}