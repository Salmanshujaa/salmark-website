import Link from "next/link";
import { getCategories } from "../../../services/category.service";
import { supabase } from "../../../lib/supabase";


export default async function CategoriesPage() {


  const categories = await getCategories();



  const categoriesWithCount =
    await Promise.all(

      categories.map(async (category) => {


        const { count } =
          await supabase
            .from("products")
            .select("*", {
              count: "exact",
              head: true,
            })
            .eq(
              "category_id",
              category.id
            );


        return {
          ...category,
          productCount: count || 0,
        };


      })

    );




  return (

    <div className="p-8">


      <div className="
        flex
        justify-between
        items-center
        mb-8
      ">


        <h1 className="text-2xl font-bold">
          Categories
        </h1>


        <Link

          href="/admin/categories/new"

          className="
          bg-black
          text-white
          px-5
          py-3
          rounded
          "

        >
          Add Category
        </Link>


      </div>





      <div className="
        grid
        grid-cols-1
        md:grid-cols-3
        gap-6
      ">


      {
        categoriesWithCount.map((category)=> (

          <div

            key={category.id}

            className="
            border
            rounded-xl
            overflow-hidden
            hover:shadow-lg
            transition
            "

          >


            <Link

              href={`/products?category=${category.id}`}

            >


              <div className="
                h-48
                bg-gray-100
              ">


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

                  <div className="
                    flex
                    items-center
                    justify-center
                    h-full
                    text-gray-400
                  ">

                    No Image

                  </div>

                }


              </div>



              <div className="p-5">


                <h2 className="
                  text-xl
                  font-semibold
                ">

                  {category.name}

                </h2>



                <p className="
                  text-gray-500
                  mt-2
                ">

                  {category.productCount} Products

                </p>


              </div>


            </Link>



            <div className="px-5 pb-5">


              <Link

                href={`/admin/categories/edit/${category.id}`}

                className="
                inline-block
                text-sm
                underline
                text-blue-600
                "

              >

                Edit Category

              </Link>


            </div>


          </div>


        ))
      }


      </div>


    </div>

  );

}