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
      )
    `)
    .eq("id", id)
    .single();

  if (error || !product) {
    notFound();
  }

  return (
    <main className="max-w-3xl mx-auto p-10">

      <h1 className="text-3xl font-bold mb-8">
        Edit Product
      </h1>

      <form
        action={updateProduct.bind(null, id)}
        className="space-y-5"
      >

        {/* Model Number */}
        <div>
          <label className="block mb-2 font-semibold">
            Model Number
          </label>

          <input
            name="model_number"
            defaultValue={product.model_number}
            className="
              w-full
              border
              p-3
              rounded
            "
          />
        </div>


        {/* Product Name */}
       <ImproveProductTitle
  productName={product.name}
  categoryName={product.category}
  modelNumber={product.model_number}
  specifications={product.specifications}
/>


        {/* Category */}
        <div>
          <label className="block mb-2 font-semibold">
            Category
          </label>

          <input
            name="category"
            defaultValue={product.category}
            className="
              w-full
              border
              p-3
              rounded
            "
          />
        </div>


        {/* Description + AI */}
        <div>
          <label className="block mb-2 font-semibold">
            Description
          </label>

          <EditDescriptionAI
            productName={product.name}
            categoryName={product.category}
            modelNumber={product.model_number}
            specifications={product.specifications}
            description={product.description || ""}
          />
        </div>


        {/* Specifications */}
        <EditSpecifications
          attributes={
            product.product_attributes || []
          }
        />


        {/* Colors & Related Models */}
        <EditVariants
          variants={
            product.product_variants || []
          }
        />


        {/* Wholesale Price */}
        <div>
          <label className="block mb-2 font-semibold">
            Wholesale Price
          </label>

          <input
            name="price"
            type="number"
            step="0.01"
            defaultValue={product.price}
            className="
              w-full
              border
              p-3
              rounded
            "
          />
        </div>


        {/* Minimum Order */}
        <div>
          <label className="block mb-2 font-semibold">
            Minimum Order
          </label>

          <input
            name="min_order"
            type="number"
            defaultValue={product.min_order}
            className="
              w-full
              border
              p-3
              rounded
            "
          />
        </div>


        {/* Stock */}
        <div>
          <label className="block mb-2 font-semibold">
            Stock
          </label>

          <input
            name="stock"
            type="number"
            defaultValue={product.stock}
            className="
              w-full
              border
              p-3
              rounded
            "
          />
        </div>


        {/* Current Cover Image */}
     {/* Current Cover Image */}

{product.image_url && (
  <div>

    <label className="block mb-2 font-semibold">
      Current Cover Image
    </label>

    <img
      src={product.image_url}
      alt={product.name}
      className="
        w-40
        rounded
        border
      "
    />

  </div>
)}


{/* AI Product Image */}

{product.image_url && (
  <GenerateProductImageAI
    productId={id}
    productName={product.name}
    categoryName={product.category}
    imageUrl={product.image_url}
  />
)}


        {/* New Cover Image */}
        <input
          type="file"
          name="image"
          accept="image/*"
          className="
            w-full
            border
            p-3
            rounded
          "
        />


        {/* Save Changes */}
        <button
          type="submit"
          className="
            bg-black
            text-white
            px-6
            py-3
            rounded-lg
            hover:bg-gray-800
            transition
          "
        >
          Save Changes
        </button>

      </form>


      {/* Product Media */}
      <div className="mt-10">

        <ProductMediaManager
          productId={Number(id)}
        />

      </div>

    </main>
  );
}