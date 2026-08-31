 
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";


interface Product {

  id: number;

  name: string;

  name_ar?: string | null;

  model_number: string;

  price: number;

  image_url: string;

  category?: string | null;

  categories?: {
    id: number;
    name: string;
    name_ar?: string | null;
  } | null;

}


export default function FavoriteProducts() {

  const locale =
    useLocale();

  const t =
    useTranslations(
      "favorites"
    );


  const isArabic =
    locale === "ar";


  const [
    products,
    setProducts
  ] =
    useState<Product[]>([]);


  const [
    loading,
    setLoading
  ] =
    useState(true);


  // ======================================================
  // Load Favorites
  // ======================================================

  useEffect(() => {

    async function loadFavorites() {

      try {

        const favorites: number[] =
          JSON.parse(
            localStorage.getItem(
              "favorites"
            ) || "[]"
          );


        if (
          favorites.length === 0
        ) {

          setProducts([]);

          setLoading(false);

          return;

        }


        const response =
          await fetch(
            `/api/favorites?ids=${favorites.join(",")}`
          );


        if (!response.ok) {

          throw new Error(
            "Failed to load favorites"
          );

        }


        const data =
          await response.json();


        setProducts(
          data.products || []
        );

      } catch (error) {

        console.error(
          "LOAD FAVORITES ERROR:",
          error
        );

        setProducts([]);

      } finally {

        setLoading(false);

      }

    }


    loadFavorites();

  }, []);


  // ======================================================
  // Remove Favorite
  // ======================================================

  function removeFavorite(
    id: number
  ) {

    const favorites: number[] =
      JSON.parse(
        localStorage.getItem(
          "favorites"
        ) || "[]"
      );


    const updated =
      favorites.filter(
        item =>
          item !== id
      );


    localStorage.setItem(
      "favorites",
      JSON.stringify(
        updated
      )
    );


    setProducts(
      current =>
        current.filter(
          item =>
            item.id !== id
        )
    );

  }


  // ======================================================
  // Loading
  // ======================================================

  if (loading) {

    return (

      <div
        className="
        text-center
        py-20
        "
      >

        {t("loading")}

      </div>

    );

  }


  // ======================================================
  // Empty
  // ======================================================

  if (
    products.length === 0
  ) {

    return (

      <div
        className="
        text-center
        py-20
        "
      >

        <h2
          className="
          text-2xl
          font-bold
          "
        >

          {t(
            "emptyTitle"
          )}

        </h2>


        <p
          className="
          text-gray-500
          mt-3
          "
        >

          {t(
            "emptyDescription"
          )}

        </p>

      </div>

    );

  }


  // ======================================================
  // Products
  // ======================================================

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
          product => {

            const productName =
              isArabic &&
              product.name_ar
                ? product.name_ar
                : product.name;


            const productCategory =
              isArabic &&
              product.categories?.name_ar
                ? product.categories.name_ar
                : product.categories?.name ||
                  product.category ||
                  "";


            return (

              <div
                key={
                  product.id
                }
                className="
                border
                rounded-xl
                overflow-hidden
                p-4
                "
              >

                {/* Image */}

                <img
                  src={
                    product.image_url
                  }

                  alt={
                    productName
                  }

                  className="
                  w-full
                  h-64
                  object-cover
                  rounded-lg
                  "
                />


                {/* Category */}

                <p
                  className="
                  text-sm
                  text-gray-500
                  mt-4
                  "
                >

                  {
                    productCategory
                  }

                </p>


                {/* Name */}

                <h3
                  className="
                  font-bold
                  text-lg
                  mt-1
                  "
                >

                  {
                    productName
                  }

                </h3>


                {/* Model */}

                <p
                  className="
                  text-gray-500
                  mt-1
                  "
                >

                  {
                    t("model")
                  }

                  {" "}

                  {product.model_number}

                </p>


                {/* Price */}

                <p
                  className="
                  font-bold
                  text-xl
                  mt-3
                  "
                >

                  $
                  {product.price}

                </p>


                {/* Actions */}

                <div
                  className="
                  flex
                  gap-3
                  mt-5
                  "
                >

                  <Link
                    href={
                      `/${locale}/products/${product.id}`
                    }

                    className="
                    flex-1
                    text-center
                    bg-black
                    text-white
                    py-2
                    rounded-lg
                    "
                  >

                    {
                      t("view")
                    }

                  </Link>


                  <button
                    onClick={() =>
                      removeFavorite(
                        product.id
                      )
                    }

                    className="
                    border
                    px-4
                    rounded-lg
                    "
                    aria-label={
                      t("remove")
                    }
                  >

                    ❌

                  </button>

                </div>

              </div>

            );

          }
        )
      }

    </div>

  );

}
 
