"use client";

import Image from "next/image";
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
  const t = useTranslations("productDetails");

  if (!products || products.length === 0) {
    return null;
  }

  const isArabic = locale === "ar";

  return (
    <section className="mt-16">
      {/* Title */}
      <h2 className="mb-6 text-2xl font-bold">
        {t("youMayAlsoLike")}
      </h2>

      {/* Products */}
      <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
        {products.map((product) => {
          // Product Name
          const productName =
            isArabic && product.name_ar
              ? product.name_ar
              : product.name;

          // Category
          const productCategory =
            isArabic && product.categories?.name_ar
              ? product.categories.name_ar
              : product.categories?.name || product.category;

          return (
            <Link
              key={product.id}
              href={`/${locale}/products/${product.id}`}
              className="overflow-hidden rounded-2xl border transition hover:shadow-lg"
            >
              {/* Image */}
              <div className="relative h-48 w-full">
                <Image
                  src={product.image_url || "/placeholder.png"}
                  alt={productName || "Product image"}
                  fill
                  sizes="(max-width: 767px) 50vw, 25vw"
                  loading="lazy"
                  className="object-cover"
                />
              </div>

              {/* Information */}
              <div className="p-4">
                {/* Category */}
                <p className="text-sm text-gray-500">
                  {productCategory}
                </p>

                {/* Name */}
                <h3 className="mt-1 line-clamp-2 font-semibold">
                  {productName}
                </h3>

                {/* Model */}
                <p className="mt-2 text-sm">
                  {t("model")}{" "}
                  <span className="font-semibold">
                    {product.model_number}
                  </span>
                </p>

                {/* Price */}
                <p className="mt-3 font-bold">
                  ${product.price}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}