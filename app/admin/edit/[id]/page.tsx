import { supabase } from "../../../../lib/supabase";
import { updateProduct } from "./actions";
import { notFound } from "next/navigation";

import EditDescriptionAI from "../../../../components/EditDescriptionAI";
import ImproveProductTitle from "../../../../components/ImproveProductTitle";
import GenerateProductImageAI from "../../../../components/GenerateProductImageAI";

import ProductMediaManager from "../../../../components/ProductMediaManager";
import EditSpecifications from "../../../../components/EditSpecifications";
import EditVariants from "../../../../components/EditVariants";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditProductPage({
  params,
}: PageProps) {
  const { id } = await params;

  const {
    data: product,
    error,
  } = await supabase
    .from("products")
    .select(`
      *,
      product_attributes(
        id,
        attribute_name,
        attribute_value
      ),
      product_variants(
        id,
        model_number,
        color,
        image_url
      ),
      product_media(
        id,
        product_id,
        type,
        url,
        is_cover,
        sortorder,
        created_at
      )
    `)
    .eq("id", id)
    .single();

  if (error || !product) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-5xl p-6 md:p-10">

      {/* ===================================== */}
      {/* HEADER */}
      {/* ===================================== */}

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Edit Product
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage product information, images,
          specifications and variants.
        </p>
      </div>


      {/* ===================================== */}
      {/* PRODUCT IMAGES - TOP */}
      {/* ===================================== */}

      <div className="mb-10">
        <ProductMediaManager
          productId={Number(id)}
          media={product.product_media || []}
        />
      </div>


      {/* ===================================== */}
      {/* PRODUCT FORM */}
      {/* ===================================== */}

      <form
        action={updateProduct.bind(null, id)}
        className="space-y-6"
      >

        {/* Model Number */}

        <div>
          <label className="mb-2 block font-semibold text-gray-900">
            Model Number
          </label>

          <input
            name="model_number"
            defaultValue={
              product.model_number
            }
            className="
              w-full
              rounded-lg
              border
              p-3
              outline-none
              transition
              focus:border-black
            "
          />
        </div>


        {/* Product Name + AI */}

        <ImproveProductTitle
          productName={product.name}
          categoryName={product.category}
          modelNumber={
            product.model_number
          }
          specifications={
            product.specifications
          }
        />


        {/* Category */}

        <div>
          <label className="mb-2 block font-semibold text-gray-900">
            Category
          </label>

          <input
            name="category"
            defaultValue={
              product.category
            }
            className="
              w-full
              rounded-lg
              border
              p-3
              outline-none
              transition
              focus:border-black
            "
          />
        </div>


        {/* Description + AI */}

        <div>
          <label className="mb-2 block font-semibold text-gray-900">
            Description
          </label>

          <EditDescriptionAI
            productName={product.name}
            categoryName={product.category}
            modelNumber={
              product.model_number
            }
            specifications={
              product.specifications
            }
            description={
              product.description || ""
            }
          />
        </div>


        {/* Specifications */}

        <EditSpecifications
          attributes={
            product.product_attributes ||
            []
          }
        />


        {/* Colors & Related Models */}

        <EditVariants
          variants={
            product.product_variants ||
            []
          }
        />


        {/* Wholesale Price */}

        <div>
          <label className="mb-2 block font-semibold text-gray-900">
            Wholesale Price
          </label>

          <input
            name="price"
            type="number"
            step="0.01"
            defaultValue={
              product.price
            }
            className="
              w-full
              rounded-lg
              border
              p-3
              outline-none
              transition
              focus:border-black
            "
          />
        </div>


        {/* Minimum Order */}

        <div>
          <label className="mb-2 block font-semibold text-gray-900">
            Minimum Order
          </label>

          <input
            name="min_order"
            type="number"
            defaultValue={
              product.min_order
            }
            className="
              w-full
              rounded-lg
              border
              p-3
              outline-none
              transition
              focus:border-black
            "
          />
        </div>


        {/* Stock */}

        <div>
          <label className="mb-2 block font-semibold text-gray-900">
            Stock
          </label>

          <input
            name="stock"
            type="number"
            defaultValue={
              product.stock
            }
            className="
              w-full
              rounded-lg
              border
              p-3
              outline-none
              transition
              focus:border-black
            "
          />
        </div>


        {/* ===================================== */}
        {/* CURRENT COVER - INFORMATION ONLY */}
        {/* ===================================== */}

        {product.image_url && (
          <div
            className="
              rounded-2xl
              border
              bg-gray-50
              p-5
            "
          >
            <div className="mb-3">
              <h3 className="font-semibold text-gray-900">
                Current Cover Image
              </h3>

              <p className="text-sm text-gray-500">
                The cover image is managed from
                Product Images above.
              </p>
            </div>

            <img
              src={product.image_url}
              alt={
                product.name ||
                "Product image"
              }
              className="
                h-40
                w-40
                rounded-xl
                border
                object-cover
              "
            />
          </div>
        )}


        {/* ===================================== */}
        {/* AI PRODUCT IMAGE */}
        {/* ===================================== */}

        {product.image_url && (
          <GenerateProductImageAI
            productId={id}
            productName={product.name}
            categoryName={
              product.category
            }
            imageUrl={
              product.image_url
            }
          />
        )}


        {/* ===================================== */}
        {/* SAVE */}
        {/* ===================================== */}

        <div className="pt-4">
          <button
            type="submit"
            className="
              rounded-lg
              bg-black
              px-6
              py-3
              font-semibold
              text-white
              transition
              hover:bg-gray-800
            "
          >
            Save Changes
          </button>
        </div>

      </form>

    </main>
  );
}