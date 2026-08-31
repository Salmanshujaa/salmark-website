import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import {
  getProducts,
  getFeaturedProducts,
  getNewArrivals
} from "../../services/product.service";

import {
  getCategories
} from "../../services/category.service";

import {
  getHeroSlides
} from "../../services/website.service";

import ProductCard from "../../components/ProductCard";
import ProductSlider from "../../components/ProductSlider";
import HeroSlider from "../../components/HeroSlider";
import RecentlyViewed from "../../components/RecentlyViewed";


export default async function HomePage({
  params,
}: {
  params: Promise<{
    locale: string;
  }>;
}) {

  const { locale } = await params;
const t = await getTranslations("home");

  const {
    products
  } = await getProducts(
    "",
    1,
    8
  );


  const featuredProducts =
    await getFeaturedProducts(8);


  const newArrivals =
    await getNewArrivals(8);


  const categories =
    await getCategories();


  const heroSlides =
    await getHeroSlides();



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
              {t("eyebrow")}
            </p>


            <h1
              className="
                text-5xl
                md:text-6xl
                font-bold
                leading-tight
              "
            >
              {t("title")}
            </h1>


            <p
              className="
                mt-6
                text-lg
                text-gray-600
                max-w-lg
              "
            >
             {t("description")}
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
                {t("browse")}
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
                {t("quote")}
              </Link>

            </div>


          </div>


          <HeroSlider
            slides={heroSlides}
          />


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
          {t("categories")}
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
    (category) => (

      <Link
        key={category.id}
        href={{
          pathname: "/products",
          query: {
           search:
  locale === "ar" && category.name_ar
    ? category.name_ar
    : category.name,
          },
        }}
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
  {locale === "ar" && category.name_ar
    ? category.name_ar
    : category.name}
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
          {t("popular")}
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
          {t("newArrivals")}
        </h2>


        <ProductSlider
          products={newArrivals}
        />

      </section>



     {/* Latest Products */}

<section
  className="
    max-w-[1400px]
    mx-auto
    px-3
    sm:px-6
    py-10
    md:py-16
  "
>

  <h2
    className="
      text-2xl
      sm:text-3xl
      font-bold
      mb-5
      sm:mb-8
    "
  >
    {t("latest")}
  </h2>

  <div
    className="
      grid
      grid-cols-2
      sm:grid-cols-3
      lg:grid-cols-4
      gap-3
      sm:gap-5
      lg:gap-6
    "
  >

    {
      products.map(
        (product) => (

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