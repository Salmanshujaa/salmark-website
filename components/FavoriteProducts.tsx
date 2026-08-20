"use client";

import { useEffect, useState } from "react";
import Link from "next/link";


interface Product {

  id:number;

  name:string;

  model_number:string;

  price:number;

  image_url:string;

}



export default function FavoriteProducts(){


  const [products,setProducts] =
    useState<Product[]>([]);



  const [loading,setLoading] =
    useState(true);





  useEffect(()=>{


    async function loadFavorites(){


      const favorites:number[] =
        JSON.parse(
          localStorage.getItem("favorites") || "[]"
        );



      if(
        favorites.length === 0
      ){

        setProducts([]);

        setLoading(false);

        return;

      }






      const response =
        await fetch(
          `/api/favorites?ids=${favorites.join(",")}`
        );



      const data =
        await response.json();



      setProducts(
        data.products || []
      );


      setLoading(false);


    }



    loadFavorites();


  },[]);







  function removeFavorite(id:number){


    const favorites:number[] =
      JSON.parse(
        localStorage.getItem("favorites") || "[]"
      );



    const updated =
      favorites.filter(
        item=>item !== id
      );



    localStorage.setItem(
      "favorites",
      JSON.stringify(updated)
    );



    setProducts(
      products.filter(
        item=>item.id !== id
      )
    );


  }








  if(loading){

    return (

      <div className="text-center py-20">

        Loading favorites...

      </div>

    );

  }







  if(products.length === 0){


    return (

      <div className="text-center py-20">


        <h2 className="text-2xl font-bold">

          No Favorite Products

        </h2>


        <p className="text-gray-500 mt-3">

          Add products to your favorites.

        </p>


      </div>

    );


  }









  return (

    <div

      className="
      grid
      grid-cols-1
      sm:grid-cols-2
      lg:grid-cols-3
      gap-6
      "

    >



      {
        products.map(
          (product)=>(


            <div

              key={product.id}

              className="
              border
              rounded-xl
              overflow-hidden
              p-4
              "

            >



              <img

                src={
                  product.image_url
                }

                alt={
                  product.name
                }

                className="
                w-full
                h-64
                object-cover
                rounded-lg
                "

              />






              <h3

                className="
                font-bold
                text-lg
                mt-4
                "

              >

                {product.name}

              </h3>






              <p className="text-gray-500 mt-1">

                Model:
                {" "}
                {product.model_number}

              </p>






              <p className="font-bold text-xl mt-3">

                ${product.price}

              </p>








              <div

                className="
                flex
                gap-3
                mt-5
                "

              >



                <Link

                  href={`/products/${product.id}`}

                  className="
                  flex-1
                  text-center
                  bg-black
                  text-white
                  py-2
                  rounded-lg
                  "

                >

                  View

                </Link>






                <button

                  onClick={()=>
                    removeFavorite(
                      product.id
                    )
                  }

                  className="
                  border
                  px-4
                  rounded-lg
                  "

                >

                  ❌

                </button>



              </div>




            </div>


          )
        )
      }



    </div>

  );


}