import Image from "next/image";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";

import {
  getProductById,
  getSimilarProducts,
} from "@/services/product.service";

import AddToQuoteButton from "@/components/AddToQuoteButton";
import ProductGallery from "@/components/ProductGallery";
import FavoriteButton from "@/components/FavoriteButton";
import ProductActions from "@/components/ProductActions";
import SimilarProducts from "@/components/SimilarProducts";
import RecentlyViewedTracker from "@/components/RecentlyViewedTracker";

interface ProductPageProps {
  params: Promise<{
    locale: string;
    id: string;
  }>;
}

export default async function ProductPage({
  params,
}: ProductPageProps) {
  const { locale, id } = await params;

  const t = await getTranslations("productDetails");
  const currentLocale = await getLocale();

  const productId = Number(id);

  if (!Number.isFinite(productId)) {
    notFound();
  }

  const product = await getProductById(productId);

  if (!product) {
    notFound();
  }

  const isArabic = currentLocale === "ar";

  const productName = isArabic
    ? product.name_ar || product.name
    : product.name;

  const productDescription = isArabic
    ? product.description_ar || product.description
    : product.description;

  const productCategory = isArabic
    ? product.category_ar || product.category
    : product.category;

  const similarProducts = product.category_id
    ? await getSimilarProducts(product.id, product.category_id, 4)
    : [];

  const media = [
    {
      id: 0,
      type: "image",
      url: product.image_url,
      is_cover: true,
    },
    ...(product.product_media || []),
  ].filter((item: any) => item.url);

  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 text-sm text-gray-500">
          <span>{t("home")}</span>
          <span className="mx-2">/</span>

          {productCategory && (
            <>
              <span>{productCategory}</span>
              <span className="mx-2">/</span>
            </>
          )}

          <span className="text-gray-900">{productName}</span>
        </div>

        {/* Product Main Section */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          {/* Gallery */}
          <div>
            <ProductGallery media={media} />
          </div>

          {/* Product Info */}
          <div className="flex flex-col">
            {/* Category */}
            {productCategory && (
              <div className="mb-3 text-sm font-medium uppercase tracking-wide text-gray-500">
                {productCategory}
              </div>
            )}

            {/* Model Number */}
            {product.model_number && (
              <div className="mb-3 text-sm text-gray-500">
                {t("modelNumber")}:{" "}
                <span className="font-medium text-gray-900">
                  {product.model_number}
                </span>
              </div>
            )}

            {/* Title */}
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
                {productName}
              </h1>

              <FavoriteButton productId={product.id} />
            </div>

            {/* Price */}
            <div className="mt-6">
              <div className="text-2xl font-semibold text-gray-900">
                ${Number(product.price || 0).toFixed(2)}
              </div>
            </div>

            {/* Description */}
            {productDescription && (
              <div className="mt-6">
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-900">
                  {t("description")}
                </h2>

                <p className="whitespace-pre-line leading-7 text-gray-600">
                  {productDescription}
                </p>
              </div>
            )}

            {/* Minimum Order */}
            <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-4">
              <div className="text-sm text-gray-500">
                {t("minimumOrder")}
              </div>

              <div className="mt-1 text-lg font-semibold text-gray-900">
                {product.min_order || 12} {t("pieces")}
              </div>
            </div>

            {/* Stock */}
            {product.stock !== undefined && product.stock !== null && (
              <div className="mt-4">
                <span className="text-sm text-gray-500">
                  {t("stock")}:
                </span>{" "}
                <span className="text-sm font-medium text-gray-900">
                  {product.stock}
                </span>
              </div>
            )}

            {/* Product Actions */}
            <div className="mt-8">
              <ProductActions product={product} />
            </div>

            {/* Add To Quote */}
            <div className="mt-4">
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

        {/* Attributes */}
        {product.product_attributes &&
          product.product_attributes.length > 0 && (
            <section className="mt-16 border-t border-gray-200 pt-10">
              <h2 className="mb-6 text-2xl font-semibold text-gray-900">
                {t("attributes")}
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {product.product_attributes.map((attribute: any) => (
                  <div
                    key={attribute.id}
                    className="rounded-xl border border-gray-200 p-4"
                  >
                    <div className="text-sm text-gray-500">
                      {attribute.attribute_name}
                    </div>

                    <div className="mt-1 font-medium text-gray-900">
                      {attribute.attribute_value}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

        {/* Variants */}
        {product.product_variants &&
          product.product_variants.length > 0 && (
            <section className="mt-16 border-t border-gray-200 pt-10">
              <h2 className="mb-6 text-2xl font-semibold text-gray-900">
                {t("variants")}
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {product.product_variants.map((variant: any) => (
                  <div
                    key={variant.id}
                    className="flex items-center gap-4 rounded-xl border border-gray-200 p-4"
                  >
                    {/* Variant Image */}
                    {variant.image_url ? (
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg">
                        <Image
                          src={variant.image_url}
                          alt={variant.color || variant.model_number || "Variant"}
                          fill
                          sizes="80px"
                          loading="lazy"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="h-20 w-20 shrink-0 rounded-lg bg-gray-100" />
                    )}

                    {/* Variant Info */}
                    <div className="min-w-0">
                      {variant.model_number && (
                        <div className="font-medium text-gray-900">
                          {variant.model_number}
                        </div>
                      )}

                      {variant.color && (
                        <div className="mt-1 text-sm text-gray-500">
                          {variant.color}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

        {/* Similar Products */}
        {similarProducts.length > 0 && (
          <section className="mt-16 border-t border-gray-200 pt-10">
            <SimilarProducts
  products={similarProducts}
  locale={locale}
/>
          </section>
        )}

        {/* Recently Viewed */}
        <RecentlyViewedTracker
          product={{
            id: product.id,
            name: product.name,
            name_ar: product.name_ar,
            image_url: product.image_url,
            price: product.price,
          }}
        />
      </div>
    </main>
  );
}