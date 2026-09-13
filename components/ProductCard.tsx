"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

interface Product {
  id: number;
  model_number: string;

  name: string;
  name_ar?: string | null;

  category: string;
  category_ar?: string | null;

  price: number;
  image_url: string | null;
  min_order: number;
}

export default function ProductCard({
  product,
}: {
  product: Product;
}) {
  const pathname = usePathname();

  const t = useTranslations("productCard");

  // ==============================
  // Detect current language
  // ==============================

  const locale =
    pathname?.split("/")[1] === "ar"
      ? "ar"
      : "en";

  // ==============================
  // Product language
  // ==============================

  const productName =
    locale === "ar" && product.name_ar
      ? product.name_ar
      : product.name;

  const productCategory =
    locale === "ar" && product.category_ar
      ? product.category_ar
      : product.category;

  // ==============================
  // Product link
  // ==============================

  const productLink =
    `/${locale}/products/${product.id}`;

  return (
    <div
      className="
        bg-white
        border
        rounded-lg
        sm:rounded-xl
        overflow-hidden
        hover:shadow-lg
        transition
        group
      "
    >

      {/* ==========================
          Image
      ========================== */}

      <Link href={productLink}>
        <div
          className="
            relative
            h-28
            sm:h-48
            md:h-52
            lg:h-60
            overflow-hidden
            bg-gray-100
          "
        >

          {product.image_url ? (

            <Image
              src={product.image_url}
              alt={productName}
              fill
              sizes="
                (max-width: 639px) 50vw,
                (max-width: 1023px) 33vw,
                25vw
              "
              loading="lazy"
              className="
                object-cover
                group-hover:scale-105
                transition
                duration-300
              "
            />

          ) : (

            <div
              className="
                w-full
                h-full
                flex
                items-center
                justify-center
                text-[10px]
                sm:text-xs
                text-gray-400
              "
            >
              {t("noImage")}
            </div>

          )}

        </div>
      </Link>


      {/* ==========================
          Content
      ========================== */}

      <div
        className="
          p-2
          sm:p-4
          lg:p-5
        "
      >

        {/* ==========================
            Category
        ========================== */}

        <p
          className="
            hidden
            sm:block
            text-xs
            text-gray-500
            uppercase
            tracking-wide
          "
        >
          {productCategory}
        </p>


        {/* ==========================
            Product Name
        ========================== */}

        <h2
          className="
            text-xs
            sm:text-base
            lg:text-lg
            font-bold
            sm:mt-2
            line-clamp-2
            min-h-[32px]
            sm:min-h-[40px]
          "
        >
          {productName}
        </h2>


        {/* ==========================
            Model
        ========================== */}

        <div className="mt-1 sm:mt-2">

          <span
            className="
              text-[9px]
              sm:text-xs
              bg-gray-100
              px-1.5
              sm:px-2
              py-0.5
              sm:py-1
              rounded-full
              inline-block
              max-w-full
              truncate
            "
          >
            {t("model")}:{" "}
            {product.model_number}
          </span>

        </div>


        {/* ==========================
            Price
        ========================== */}

        <div
          className="
            mt-2
            sm:mt-4
          "
        >

          <p
            className="
              hidden
              sm:block
              text-sm
              text-gray-500
            "
          >
            {t("wholesalePrice")}
          </p>


          <p
            className="
              text-base
              sm:text-xl
              lg:text-2xl
              font-bold
            "
          >
            ${product.price}
          </p>

        </div>


        {/* ==========================
            MOQ
        ========================== */}

        <p
          className="
            mt-1
            sm:mt-3
            text-[9px]
            sm:text-sm
            text-gray-600
          "
        >
          {t("moq")}:

          <span className="font-semibold">
            {" "}
            {product.min_order}{" "}
            {t("pcs")}
          </span>

        </p>


        {/* ==========================
            Actions
        ========================== */}

        <div
          className="
            mt-2
            sm:mt-5
            flex
            gap-1
            sm:gap-3
          "
        >

          {/* View */}

          <Link
            href={productLink}
            className="
              flex-1
              text-center
              border
              rounded-md
              sm:rounded-lg
              py-1
              sm:py-2
              text-[9px]
              sm:text-sm
              font-medium
              hover:bg-gray-100
              transition
            "
          >
            {t("view")}
          </Link>


          {/* Quote */}

          <Link
            href={`${productLink}?quote=true`}
            className="
              flex-1
              text-center
              bg-black
              text-white
              rounded-md
              sm:rounded-lg
              py-1
              sm:py-2
              text-[9px]
              sm:text-sm
              font-medium
              hover:bg-gray-800
              transition
            "
          >
            {t("quote")}
          </Link>

        </div>

      </div>

    </div>
  );
}