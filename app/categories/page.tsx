import Link from "next/link";
import { getCategories } from "../../services/category.service";
import { supabase } from "../../lib/supabase";


export const revalidate = 0;


export default async function CategoriesPage() {


  const categories =
    await getCategories();





  const categoriesWithCount =
    await Promise.all(

      categories.map(
        async (category) => {


          const { count } =
            await supabase
              .from("products")
              .select(
                "id",
                {
                  count: "exact",
                  head: true,
                }
              )
              .eq(
                "category",
                category.name
              );



          return {

            ...category,

            count: count || 0,

          };


        }

      )

    );






  return (

    <main

      className="
      max-w-7xl
      mx-auto
      px-6
      py-16
      "

    >



      <h1

        className="
        text-4xl
        font-bold
        mb-4
        "

      >

        Categories

      </h1>





      <p

        className="
        text-gray-500
        mb-10
        "

      >

        Explore our wholesale jewelry collections.

      </p>







      <div

        className="
        grid
        grid-cols-1
        sm:grid-cols-2
        md:grid-cols-3
        lg:grid-cols-4
        gap-6
        "

      >





        {
          categoriesWithCount.map(

            (category) => (



              <Link


                key={category.id}


                href={`/products?search=${category.name}`}



                className="
                border
                rounded-2xl
                overflow-hidden
                bg-white
                hover:shadow-xl
                transition
                "


              >





                <div

                  className="
                  h-48
                  bg-gray-100
                  "

                >


                  {

                    category.image_url ?


                    <img


                      src={category.image_url}


                      alt={category.name}


                      className="
                      w-full
                      h-full
                      object-cover
                      "

                    />


                    :


                    <div

                      className="
                      h-full
                      flex
                      items-center
                      justify-center
                      text-4xl
                      "

                    >

                      ✨

                    </div>


                  }



                </div>








                <div

                  className="
                  p-6
                  "

                >




                  <h2

                    className="
                    text-xl
                    font-bold
                    "

                  >

                    {category.name}


                  </h2>





                  <p

                    className="
                    text-gray-500
                    mt-2
                    "

                  >

                    {category.count} Products


                  </p>





                </div>





              </Link>



            )


          )

        }





      </div>





    </main>

  );

}