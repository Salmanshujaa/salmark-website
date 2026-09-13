import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";

import { getCategories } from "../../../services/category.service";
import { supabase } from "../../../lib/supabase";

export const revalidate = 0;

export default async function CategoriesPage() {
  const t = await getTranslations("categoriesPage");

  const categories = await getCategories();

  const categoriesWithCount = await Promise.all(
    categories.map(async (category) => {
      const { count } = await supabase
        .from("products")
        .select("id", {
          count: "exact",
          head: true,
        })
        .eq("category", category.name);

      return {
        ...category,
        count: count || 0,
      };
    })
  );

  return (
    <main className="mx-auto max-w-7xl px-6 py-16">
      <h1 className="mb-4 text-4xl font-bold">
        {t("title")}
      </h1>

      <p className="mb-10 text-gray-500">
        {t("description")}
      </p>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {categoriesWithCount.map((category) => (
          <Link
            key={category.id}
            href={{
              pathname: "/products",
              query: {
                search: category.name,
              },
            }}
            className="overflow-hidden rounded-2xl border bg-white transition hover:shadow-xl"
          >
            <div className="relative h-48 bg-gray-100">
              {category.image_url ? (
                <Image
                  src={category.image_url}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-4xl">
                  ✨
                </div>
              )}
            </div>

            <div className="p-6">
              <h2 className="text-xl font-bold">
                {category.name}
              </h2>

              <p className="mt-2 text-gray-500">
                {category.count} {t("products")}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}