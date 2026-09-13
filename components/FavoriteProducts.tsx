"use client";

import Image from "next/image";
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
  const locale = useLocale();
  const t = useTranslations("favorites");
  const isArabic = locale === "ar";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFavorites() {
      try {
        const favorites: number[] = JSON.parse(
          localStorage.getItem("favorites") || "[]"
        );

        if (favorites.length === 0) {
          setProducts([]);
          setLoading(false);
          return;
        }

        const response = await fetch(
          `/api/favorites?ids=${favorites.join(",")}`
        );

        if (!response.ok) {
          throw new Error("Failed to load favorites");
        }

        const data = await response.json();

        setProducts(data.products || []);
      } catch (error) {
        console.error("LOAD FAVORITES ERROR:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }

    loadFavorites();
  }, []);

  function removeFavorite(id: number) {
    const favorites: number[] = JSON.parse(
      localStorage.getItem("favorites") || "[]"
    );

    const updated = favorites.filter((item) => item !== id);

    localStorage.setItem("favorites", JSON.stringify(updated));

    setProducts((current) =>
      current.filter((item) => item.id !== id)
    );
  }

  if (loading) {
    return (
      <div className="py-20 text-center">
        {t("loading")}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-2xl font-bold">
          {t("emptyTitle")}
        </h2>

        <p className="mt-3 text-gray-500">
          {t("emptyDescription")}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => {
        const productName =
          isArabic && product.name_ar
            ? product.name_ar
            : product.name;

        const productCategory =
          isArabic && product.categories?.name_ar
            ? product.categories.name_ar
            : product.categories?.name ||
              product.category ||
              "";

        return (
          <div
            key={product.id}
            className="overflow-hidden rounded-xl border p-4"
          >
            <div className="relative h-64 w-full">
              <Image
                src={product.image_url}
                alt={productName}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                loading="lazy"
                className="rounded-lg object-cover"
              />
            </div>

            <p className="mt-4 text-sm text-gray-500">
              {productCategory}
            </p>

            <h3 className="mt-1 text-lg font-bold">
              {productName}
            </h3>

            <p className="mt-1 text-gray-500">
              {t("model")} {product.model_number}
            </p>

            <p className="mt-3 text-xl font-bold">
              ${product.price}
            </p>

            <div className="mt-5 flex gap-3">
              <Link
                href={`/${locale}/products/${product.id}`}
                className="flex-1 rounded-lg bg-black py-2 text-center text-white"
              >
                {t("view")}
              </Link>

              <button
                onClick={() => removeFavorite(product.id)}
                className="rounded-lg border px-4"
                aria-label={t("remove")}
              >
                ❌
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}