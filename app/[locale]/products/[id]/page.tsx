import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import {
  getProductById,
  getSimilarProducts,
} from "../../../../services/product.service";

import AddToQuoteButton from "../../../../components/AddToQuoteButton";
import ProductGallery from "../../../../components/ProductGallery";
import FavoriteButton from "../../../../components/FavoriteButton";
import ProductActions from "../../../../components/ProductActions";
import SimilarProducts from "../../../../components/SimilarProducts";
import RecentlyViewedTracker from "../../../../components/RecentlyViewedTracker";

interface Props {
  params: Promise<{
    id: string;
    locale: string;
  }>;
}

export default async function ProductDetailsPage({
  params,
}: Props) {
  const { id, locale } = await params;

  const t = await getTranslations("productDetails");

  // ======================================================
  // Get Product
  // ======================================================

  const product = await getProductById(Number(id));

  if (!product) {
    notFound();
  }

  // ======================================================
  // Language
  // ======================================================

  const isArabic = locale === "ar";

  // ======================================================
  // Localized Product Data
  // ======================================================

  const productName =
    isArabic && product.name_ar
      ? product.name_ar
      : product.name;

  const productDescription =
    isArabic && product.description_ar
      ? product.description_ar
      : product.description;

  const productCategory =
    isArabic && product.categories?.name_ar
      ? product.categories.name_ar
      : product.categories?.name || product.category;

  // ======================================================
  // Similar Products
  // ======================================================

  const similarProducts = product.category_id
    ? await getSimilarProducts(
        Number(id),
        product.category_id
      )
    : [];

  // ======================================================
  // Product Media
  // ======================================================

  const media = [
    {
      id: 0,
      type: "image",
      url: product.image_url,
      is_cover: true,
    },

    ...(product.product_media || []),
  ].filter((item: any) => item.url);

  // ======================================================
  // Render
  // ======================================================

  return (
    <main
      className="
        max-w-7xl
        mx-auto
        px-6
        py-12
      "
    >
      <div
        className="
          grid
          grid-cols-1
          lg:grid-cols-2
          gap-14
          items-start
        "
      >
        {/* =================================================
            Gallery
        ================================================= */}

        <ProductGallery media={media} />

        {/* =================================================
            Information
        ================================================= */}

        <div>
          {/* Category */}

          <p
            className="
              text-sm
              text-gray-500
              uppercase
              tracking-widest
            "
          >
            {productCategory}
          </p>

          {/* Product Name */}

          <h1
            className="
              text-4xl
              font-bold
              mt-4
            "
          >
            {productName}
          </h1>

          {/* Model */}

          <div
            className="
              mt-5
              inline-block
              bg-gray-100
              rounded-full
              px-5
              py-2
              text-sm
            "
          >
            {t("model")}:

            <span className="font-semibold">
              {" "}
              {product.model_number}
            </span>
          </div>

          {/* Favorite */}

          <div className="mt-5">
            <FavoriteButton productId={product.id} />
          </div>

          {/* Share + WhatsApp */}

          <ProductActions
            product={{
              name: productName,
              model_number: product.model_number,
            }}
          />

          {/* Price */}

          <div
            className="
              mt-8
              border-y
              py-6
            "
          >
            <p className="text-gray-500">
              {t("wholesalePrice")}
            </p>

            <p className="text-4xl font-bold mt-1">
              ${product.price}
            </p>
          </div>

          {/* =================================================
              Order Information
          ================================================= */}

          <div
            className="
              mt-6
              grid
              grid-cols-2
              gap-5
            "
          >
            {/* Minimum Order */}

            <div
              className="
                border
                rounded-xl
                p-4
              "
            >
              <p
                className="
                  text-gray-500
                  text-sm
                "
              >
                {t("minimumOrder")}
              </p>

              <p className="font-bold text-xl">
                {product.min_order} {t("pcs")}
              </p>
            </div>

            {/* Supply */}

            <div
              className="
                border
                rounded-xl
                p-4
              "
            >
              <p
                className="
                  text-gray-500
                  text-sm
                "
              >
                {t("supply")}
              </p>

              <p className="font-bold text-xl">
                {t("factory")}
              </p>
            </div>
          </div>

          {/* =================================================
              Description
          ================================================= */}

          {productDescription && (
            <div className="mt-8">
              <h2
                className="
                  text-xl
                  font-semibold
                  mb-3
                "
              >
                {t("description")}
              </h2>

              <p
                className="
                  text-gray-600
                  whitespace-pre-line
                "
              >
                {productDescription}
              </p>
            </div>
          )}

          {/* =================================================
              Specifications
          ================================================= */}

          {product.product_attributes?.length > 0 && (
            <div className="mt-8">
              <h2
                className="
                  text-xl
                  font-semibold
                  mb-4
                "
              >
                {t("specifications")}
              </h2>

              <div
                className="
                  border
                  rounded-xl
                  overflow-hidden
                "
              >
                {product.product_attributes.map(
                  (item: any) => (
                    <div
                      key={item.id}
                      className="
                        flex
                        justify-between
                        border-b
                        last:border-b-0
                        px-5
                        py-3
                      "
                    >
                      <span className="text-gray-500">
                        {item.attribute_name}
                      </span>

                      <span className="font-semibold">
                        {item.attribute_value}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* =================================================
              Variants
          ================================================= */}

          {product.product_variants?.length > 0 && (
            <div className="mt-8">
              <h2
                className="
                  text-xl
                  font-semibold
                  mb-4
                "
              >
                {t("availableColorsModels")}
              </h2>

              <div
                className="
                  grid
                  grid-cols-1
                  gap-3
                "
              >
                {product.product_variants.map(
                  (variant: any) => (
                    <div
                      key={variant.id}
                      className="
                        border
                        rounded-xl
                        p-4
                        flex
                        items-center
                        justify-between
                      "
                    >
                      <div>
                        <p
                          className="
                            font-semibold
                            text-lg
                          "
                        >
                          🎨 {variant.color}
                        </p>

                        {variant.model_number && (
                          <p
                            className="
                              text-sm
                              text-gray-500
                              mt-1
                            "
                          >
                            {t("model")}:{" "}
                            {variant.model_number}
                          </p>
                        )}
                      </div>

                      {variant.image_url && (
                        <img
                          src={variant.image_url}
                          alt={variant.color}
                          className="
                            w-20
                            h-20
                            object-cover
                            rounded-lg
                            border
                          "
                        />
                      )}
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* =================================================
              Add To Quote
          ================================================= */}

          <div className="mt-10">
            <AddToQuoteButton
              product={{
                id: product.id,
                model_number: product.model_number,
                name: productName,
                price: product.price,
                image_url: product.image_url,
              }}
            />
          </div>
        </div>
      </div>

      {/* =================================================
          Similar Products / You May Also Like
      ================================================= */}

      <SimilarProducts
        products={similarProducts}
        locale={locale}
      />

      {/* =================================================
          Recently Viewed
      ================================================= */}

      <RecentlyViewedTracker
        product={{
          id: product.id,
          name: productName,
          model_number: product.model_number,
          price: product.price,
          image_url: product.image_url,
        }}
      />
    </main>
  );
}