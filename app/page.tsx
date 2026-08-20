import Link from "next/link";

import {
  getProducts,
  getFeaturedProducts,
  getNewArrivals
} from "../services/product.service";

import {
  getCategories
} from "../services/category.service";


import ProductCard from "../components/ProductCard";
import ProductSlider from "../components/ProductSlider";
import HeroSlider from "../components/HeroSlider";
import RecentlyViewed from "../components/RecentlyViewed";




export default async function HomePage() {



  const {
    products
  } = await getProducts(
    "",
    1,
    8
  );




  const featuredProducts =
    await getFeaturedProducts(
      8
    );




  const newArrivals =
    await getNewArrivals(
      8
    );




  const categories =
    await getCategories();






  return (


    <main>






      {/* Hero Section */}


      <section

        className="
        relative
        bg-[#f8f5ef]
        overflow-hidden
        "

      >



        <div

          className="
          max-w-7xl
          mx-auto
          px-6
          py-20
          grid
          md:grid-cols-2
          gap-10
          items-center
          "

        >





          {/* Text */}


          <div>


            <p

              className="
              uppercase
              tracking-[0.3em]
              text-sm
              text-gray-500
              mb-5
              "

            >

              Wholesale Jewelry & Accessories

            </p>






            <h1

              className="
              text-5xl
              md:text-6xl
              font-bold
              leading-tight
              "

            >

              Premium Jewelry

              <br />

              From China

              <br />

              To The World


            </h1>







            <p

              className="
              mt-6
              text-lg
              text-gray-600
              max-w-lg
              "

            >

              Discover 2000+ jewelry designs with
              wholesale prices, factory supply,
              and worldwide shipping solutions.

            </p>








            <div

              className="
              flex
              gap-4
              mt-10
              "

            >


              <Link

                href="/products"

                className="
                bg-black
                text-white
                px-8
                py-3
                rounded-full
                font-semibold
                hover:bg-gray-800
                transition
                "

              >

                Browse Products

              </Link>





              <Link

                href="/quote"

                className="
                border
                border-black
                px-8
                py-3
                rounded-full
                font-semibold
                hover:bg-black
                hover:text-white
                transition
                "

              >

                Request Quote

              </Link>



            </div>








            <div

              className="
              flex
              gap-10
              mt-12
              "

            >



              <div>

                <h3 className="text-2xl font-bold">

                  2000+

                </h3>


                <p className="text-gray-500">

                  Designs

                </p>


              </div>







              <div>

                <h3 className="text-2xl font-bold">

                  MOQ 12

                </h3>


                <p className="text-gray-500">

                  Pieces

                </p>


              </div>








              <div>

                <h3 className="text-2xl font-bold">

                  Global

                </h3>


                <p className="text-gray-500">

                  Shipping

                </p>


              </div>



            </div>



          </div>








          {/* Hero Slider */}


          <HeroSlider />





        </div>



      </section>









      {/* Categories */}



      <section

        className="
        max-w-7xl
        mx-auto
        px-6
        py-16
        "

      >


        <h2

          className="
          text-3xl
          font-bold
          mb-8
          "

        >

          Explore Categories

        </h2>






        <div

          className="
          grid
          grid-cols-2
          md:grid-cols-3
          lg:grid-cols-6
          gap-5
          "

        >


          {
            categories?.map(

              (category)=>(


                <Link

                  key={category.id}

                  href={`/products?search=${category.name}`}

                  className="
                  border
                  rounded-2xl
                  p-6
                  text-center
                  hover:shadow-xl
                  transition
                  "

                >


                  <div

                    className="
                    w-16
                    h-16
                    mx-auto
                    rounded-full
                    bg-gray-100
                    flex
                    items-center
                    justify-center
                    text-2xl
                    mb-4
                    "

                  >

                    ✨

                  </div>




                  <h3 className="font-semibold">

                    {category.name}

                  </h3>


                </Link>


              )


            )
          }


        </div>


      </section>









      {/* Most Popular */}



      <section

        className="
        max-w-7xl
        mx-auto
        px-6
        py-16
        "

      >


        <h2

          className="
          text-3xl
          font-bold
          mb-8
          "

        >

          🔥 Most Popular

        </h2>




        <ProductSlider

          products={featuredProducts}

        />


      </section>









      {/* New Arrivals */}



      <section

        className="
        max-w-7xl
        mx-auto
        px-6
        py-16
        "

      >


        <h2

          className="
          text-3xl
          font-bold
          mb-8
          "

        >

          ✨ New Arrivals

        </h2>




        <ProductSlider

          products={newArrivals}

        />


      </section>









      {/* Latest Products */}



      <section

        className="
        max-w-7xl
        mx-auto
        px-6
        py-16
        "

      >


        <h2

          className="
          text-3xl
          font-bold
          mb-8
          "

        >

          Latest Products

        </h2>







        <div

          className="
          grid
          grid-cols-1
          sm:grid-cols-2
          lg:grid-cols-4
          gap-6
          "

        >


          {
            products.map(

              (product)=>(


                <ProductCard

                  key={product.id}

                  product={product}

                />


              )


            )
          }



        </div>



      </section>




<RecentlyViewed />

    </main>


  );


}