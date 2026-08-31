 
"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";


interface Props {
  products: any[];
  locale: string;
}


export default function SimilarProducts({
  products,
  locale,
}: Props) {

  const t =
    useTranslations("productDetails");


  if (
    !products ||
    products.length === 0
  ) {
    return null;
  }


  const isArabic =
    locale === "ar";


  return (

    <section
      className="
      mt-16
      "
    >

      {/* Title */}

      <h2
        className="
        text-2xl
        font-bold
        mb-6
        "
      >

        {t(
          "youMayAlsoLike"
        )}

      </h2>


      {/* Products */}

      <div
        className="
        grid
        grid-cols-2
        md:grid-cols-4
        gap-6
        "
      >

        {
          products.map(
            (product) => {

              // ==============================
              // Product Name
              // ==============================

              const productName =
                isArabic &&
                product.name_ar
                  ? product.name_ar
                  : product.name;


              // ==============================
              // Category
              // ==============================

              const productCategory =
                isArabic &&
                product.categories?.name_ar
                  ? product.categories.name_ar
                  : product.categories?.name ||
                    product.category;


              return (

                <Link
                  key={
                    product.id
                  }

                  href={
                    `/${locale}/products/${product.id}`
                  }

                  className="
                  border
                  rounded-2xl
                  overflow-hidden
                  hover:shadow-lg
                  transition
                  "
                >

                  {/* Image */}

                  <img
                    src={
                      product.image_url ||
                      "/placeholder.png"
                    }

                    alt={
                      productName
                    }

                    className="
                    w-full
                    h-48
                    object-cover
                    "
                  />


                  {/* Information */}

                  <div
                    className="
                    p-4
                    "
                  >

                    {/* Category */}

                    <p
                      className="
                      text-sm
                      text-gray-500
                      "
                    >

                      {
                        productCategory
                      }

                    </p>


                    {/* Name */}

                    <h3
                      className="
                      font-semibold
                      mt-1
                      line-clamp-2
                      "
                    >

                      {
                        productName
                      }

                    </h3>


                    {/* Model */}

                    <p
                      className="
                      text-sm
                      mt-2
                      "
                    >

                      {
                        t("model")
                      }

                      {" "}

                      <span
                        className="
                        font-semibold
                        "
                      >

                        {
                          product.model_number
                        }

                      </span>

                    </p>


                    {/* Price */}

                    <p
                      className="
                      font-bold
                      mt-3
                      "
                    >

                      $
                      {
                        product.price
                      }

                    </p>


                  </div>

                </Link>

              );

            }
          )
        }

      </div>

    </section>

  );

}
