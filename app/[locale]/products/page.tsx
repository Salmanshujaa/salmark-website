import { Link } from "@/i18n/navigation"; 
import { getTranslations } from "next-intl/server";
import ProductCard from "../../../components/ProductCard";

import {
  getProducts,
  getCategories,
} from "../../../services/product.service";

interface Props {
  params: Promise<{
    locale: string;
  }>;

  searchParams: Promise<{
    search?: string;
    page?: string;
    category_id?: string;
    min_price?: string;
    max_price?: string;
  }>;
}

export default async function ProductsPage({
  params,
  searchParams,
}: Props) {
const { locale } = await params;
const t = await getTranslations("productsPage");

  const {
    search,
    page,
    category_id,
    min_price,
    max_price,
  } = await searchParams;

  // ==============================
  // Categories
  // ==============================

  const categories = await getCategories();

  // ==============================
  // Pagination
  // ==============================

  const currentPage = Number(page) || 1;

  // ==============================
  // Products
  // ==============================

  const {
    products,
    total,
  } = await getProducts(
    search,
    currentPage,
    50,
    {
      category_id: category_id
        ? Number(category_id)
        : undefined,

      min_price: min_price
        ? Number(min_price)
        : undefined,

      max_price: max_price
        ? Number(max_price)
        : undefined,
status:true


    }
  );

  // ==============================
  // Total pages
  // ==============================

  const totalPages = Math.ceil(total / 50);

  // ==============================
  // Query builder
  // ==============================

function buildQuery(pageNumber: number) {

  const params = new URLSearchParams();


  if (search) {
    params.set(
      "search",
      search
    );
  }


  if (category_id) {
    params.set(
      "category_id",
      category_id
    );
  }


  if (min_price) {
    params.set(
      "min_price",
      min_price
    );
  }


  if (max_price) {
    params.set(
      "max_price",
      max_price
    );
  }


  params.set(
    "page",
    String(pageNumber)
  );


  return `/products?${params.toString()}`;

}

  return (
   <main className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 xl:px-8 py-6 sm:py-10">

      {/* ============================== */}
      {/* Header */}
      {/* ============================== */}

      <div className="mb-8">

       <h1 className="text-3xl font-bold">
  {t("title")}
</h1>

        <p className="text-gray-500 mt-2">
  {t("description")}
</p>

      </div>

      {/* ============================== */}
      {/* Filters */}
      {/* ============================== */}

      <form
        action=""
        method="GET"
        className="
          grid
          grid-cols-1
          sm:grid-cols-2
          lg:grid-cols-5
          gap-3
          mb-10
        "
      >

        {/* Search */}

        <input
          name="search"
          defaultValue={search || ""}
          placeholder={t("search")}
          className="
            border
            rounded-lg
            p-3
            outline-none
            focus:ring-2
            focus:ring-black
          "
        />

        {/* Category */}

        <select
          name="category_id"
          defaultValue={category_id || ""}
          className="
            border
            rounded-lg
            p-3
            outline-none
            focus:ring-2
            focus:ring-black
          "
        >

          <option value="">
  {t("allCategories")}
</option>

          {categories.map((cat: any) => (
            <option
              key={cat.id}
              value={cat.id}
            >
              {cat.name}
            </option>
          ))}

        </select>

        {/* Minimum Price */}

        <input
          type="number"
          name="min_price"
          defaultValue={min_price || ""}
          placeholder={t("minPrice")}
          className="
            border
            rounded-lg
            p-3
            outline-none
            focus:ring-2
            focus:ring-black
          "
        />

        {/* Maximum Price */}

        <input
          type="number"
          name="max_price"
          defaultValue={max_price || ""}
          placeholder={t("maxPrice")}
          className="
            border
            rounded-lg
            p-3
            outline-none
            focus:ring-2
            focus:ring-black
          "
        />

        {/* Filter Button */}

        <button
          type="submit"
          className="
            bg-black
            text-white
            rounded-lg
            px-5
            py-3
            font-medium
            hover:bg-gray-800
            transition
          "
        >
          {t("filter")}
        </button>

      </form>

      {/* ============================== */}
      {/* Products */}
      {/* ============================== */}

      {products.length === 0 ? (

        <div className="text-center py-20">

         <h2 className="text-2xl font-bold">
  {t("noProducts")}
</h2>

          <p className="text-gray-500 mt-3">
  {t("tryAnother")}
</p>

        </div>

      ) : (

        <>

          <div
  className="
    grid
    grid-cols-2
    gap-2
    sm:gap-4
    md:grid-cols-3
    lg:grid-cols-4
    xl:grid-cols-5
  "
>

            {products.map((product) => (

              <ProductCard
                key={product.id}
                product={product}
              />

            ))}

          </div>

          {/* ============================== */}
          {/* Pagination */}
          {/* ============================== */}

          {totalPages > 1 && (

            <div
              className="
                flex
                justify-center
                items-center
                gap-4
                mt-12
              "
            >

              {/* Previous */}

              {currentPage > 1 ? (

                <Link
                  href={buildQuery(currentPage - 1)}
                  className="
                    px-5
                    py-2
                    bg-black
                    text-white
                    rounded-lg
                    hover:bg-gray-800
                    transition
                  "
                >
                 ← {t("previous")}
                </Link>

              ) : (

                <span
                  className="
                    px-5
                    py-2
                    bg-gray-200
                    text-gray-400
                    rounded-lg
                  "
                >
                  ← {t("previous")}
                </span>

              )}

              {/* Page */}

              <span className="font-medium">

              {t("page")} {currentPage} {t("of")} {totalPages}

              </span>

              {/* Next */}

              {currentPage < totalPages ? (

                <Link
                  href={buildQuery(currentPage + 1)}
                  className="
                    px-5
                    py-2
                    bg-black
                    text-white
                    rounded-lg
                    hover:bg-gray-800
                    transition
                  "
                >
                 {t("next")} →
                </Link>

              ) : (

                <span
                  className="
                    px-5
                    py-2
                    bg-gray-200
                    text-gray-400
                    rounded-lg
                  "
                >
                  Next →
                </span>

              )}

            </div>

          )}

        </>

      )}

    </main>
  );
}