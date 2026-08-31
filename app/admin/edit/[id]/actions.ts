"use server";

import { supabase } from "../../../../lib/supabase";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";




// ===============================
// Update Product Info
// ===============================

export async function updateProduct(
  id:string,
  formData:FormData
){


  const model_number =
    formData.get("model_number") as string;


  const name =
    formData.get("name") as string;


  const category =
    formData.get("category") as string;


  const price =
    Number(formData.get("price"));


  const min_order =
    Number(formData.get("min_order"));


  const stock =
    Number(formData.get("stock"));


  const description =
    formData.get("description") as string;



  const updateData = {

    model_number,

    name,

    category,

    price,

    min_order,

    stock,

    description,

  };





  const {
    error:updateError
  } =
  await supabase
    .from("products")
    .update(updateData)
    .eq(
      "id",
      id
    );





if (updateError) {
  console.error(
    "UPDATE PRODUCT ERROR:",
    updateError
  );

  throw new Error(
    updateError.message
  );
}







  // ===============================
  // Update Specifications
  // ===============================


  const attributes =
    formData.get("attributes")
    ?
    JSON.parse(
      formData.get("attributes") as string
    )
    :
    [];





  await supabase
    .from("product_attributes")
    .delete()
    .eq(
      "product_id",
      Number(id)
    );






  const validAttributes =
    attributes.filter(
      (item:any)=>

        item.attribute_name &&
        item.attribute_value

    );





  if(validAttributes.length > 0){


    const rows =
      validAttributes.map(
        (item:any)=>({

          product_id:Number(id),

          attribute_name:
            item.attribute_name,

          attribute_value:
            item.attribute_value

        })
      );





    const {
      error:attributeError
    } =
    await supabase
      .from("product_attributes")
      .insert(rows);





    if(attributeError){

      throw new Error(
        attributeError.message
      );

    }

  }









  // ===============================
  // Update Product Variants
  // Colors + Related Models
  // ===============================


  const variants =
    formData.get("variants")
    ?
    JSON.parse(
      formData.get("variants") as string
    )
    :
    [];





  await supabase
    .from("product_variants")
    .delete()
    .eq(
      "product_id",
      Number(id)
    );







  const validVariants =
    variants.filter(
      (item:any)=>

        (
          item.model_number &&
          item.model_number.trim() !== ""
        )
        ||
        (
          item.color &&
          item.color.trim() !== ""
        )

    );








  if(validVariants.length > 0){


    const variantRows =
      validVariants.map(
        (item:any)=>({

          product_id:
            Number(id),

          model_number:
            item.model_number || null,

          color:
            item.color || null,

          image_url:
            item.image_url || null

        })
      );






    const {
      error:variantError
    } =
    await supabase
      .from("product_variants")
      .insert(
        variantRows
      );





    if(variantError){

      throw new Error(
        variantError.message
      );

    }


  }









  // ===============================
  // Update Cover Image
  // ===============================


  const image =
    formData.get("image") as File;





  if(
    image &&
    image.size > 0
  ){


    const ext =
      image.name
      .split(".")
      .pop();




    const fileName =
      `${Date.now()}-${Math.random()}.${ext}`;





    const {
      error:uploadError
    } =
    await supabase.storage
      .from("products")
      .upload(
        fileName,
        image
      );





    if(uploadError){

      throw new Error(
        uploadError.message
      );

    }






    const {data}
    =
    supabase.storage
      .from("products")
      .getPublicUrl(
        fileName
      );


console.log(
  "STARTING PRODUCT UPDATE"
);

console.log(
  "SUPABASE URL:",
  process.env.NEXT_PUBLIC_SUPABASE_URL
);

const {
  error: updateError
} =
await supabase
  .from("products")
  .update(updateData)
  .eq(
    "id",
    id
  );


  }







  revalidatePath(
    "/admin/products"
  );


  revalidatePath(
    `/admin/edit/${id}`
  );


  revalidatePath(
    `/products/${id}`
  );



  redirect(
    "/admin/products"
  );


}









// ===============================
// Upload Additional Images
// ===============================

export async function uploadProductImages(
  formData:FormData
){


  const product_id =
    Number(
      formData.get("product_id")
    );



  const files =
    formData.getAll(
      "images"
    ) as File[];





  for(
    const file of files
  ){


    if(
      !file ||
      file.size === 0
    )
    continue;





    const ext =
      file.name
      .split(".")
      .pop();




    const fileName =
      `${Date.now()}-${Math.random()}.${ext}`;






    const {
      error
    } =
    await supabase.storage
      .from("products")
      .upload(
        fileName,
        file
      );





    if(error){

      throw new Error(
        error.message
      );

    }






    const {data}
    =
    supabase.storage
      .from("products")
      .getPublicUrl(
        fileName
      );






    const {
      error:mediaError
    }
    =
    await supabase
      .from("product_media")
      .insert({

        product_id,

        type:"image",

        url:data.publicUrl,

        is_cover:false

      });






    if(mediaError){

      throw new Error(
        mediaError.message
      );

    }


  }





  revalidatePath(
    `/admin/edit/${product_id}`
  );


}









// ===============================
// Delete Image
// ===============================

export async function deleteProductMedia(
  id:number
){



  const {
    data:image
  }
  =
  await supabase
    .from("product_media")
    .select("*")
    .eq(
      "id",
      id
    )
    .single();





  if(!image)
    return;







  if(image.is_cover){

    throw new Error(
      "Cannot delete cover image. Change cover first."
    );

  }






  const {
    error
  }
  =
  await supabase
    .from("product_media")
    .delete()
    .eq(
      "id",
      id
    );





  if(error){

    throw new Error(
      error.message
    );

  }





  revalidatePath(
    `/admin/edit/${image.product_id}`
  );


}









// ===============================
// Set Cover Image
// ===============================

export async function setCoverImage(
  mediaId:number,
  productId:number
){



  await supabase
    .from("product_media")
    .update({

      is_cover:false

    })
    .eq(
      "product_id",
      productId
    );






  const {
    data:newCover,
    error
  }
  =
  await supabase
    .from("product_media")
    .update({

      is_cover:true

    })
    .eq(
      "id",
      mediaId
    )
    .select()
    .single();






  if(error){

    throw new Error(
      error.message
    );

  }







  await supabase
    .from("products")
    .update({

      image_url:
        newCover.url

    })
    .eq(
      "id",
      productId
    );






  revalidatePath(
    `/admin/edit/${productId}`
  );


  revalidatePath(
    `/products/${productId}`
  );


}


// ===============================
// Update Existing Product Image
// ===============================

export async function updateProductMediaImage(
  mediaId: number,
  file: File
) {
  if (!file || file.size === 0) {
    throw new Error(
      "No image file provided."
    );
  }

  // Get existing media
  const {
    data: existingImage,
    error: fetchError,
  } = await supabase
    .from("product_media")
    .select("*")
    .eq("id", mediaId)
    .single();

  if (fetchError) {
    throw new Error(
      fetchError.message
    );
  }

  if (!existingImage) {
    throw new Error(
      "Image not found."
    );
  }

  // Get file extension
  const extension =
    file.name
      .split(".")
      .pop()
      ?.toLowerCase() || "webp";

  // Create unique filename
  const fileName =
    `${Date.now()}-${Math.random()
      .toString(36)
      .substring(2)}.${extension}`;

  // Upload edited image
  const {
    error: uploadError,
  } = await supabase.storage
    .from("products")
    .upload(
      fileName,
      file
    );

  if (uploadError) {
    throw new Error(
      uploadError.message
    );
  }

  // Get public URL
  const {
    data: publicUrlData,
  } =
    supabase.storage
      .from("products")
      .getPublicUrl(
        fileName
      );

  const newUrl =
    publicUrlData.publicUrl;

  // Update product_media
  const {
    error: updateError,
  } = await supabase
    .from("product_media")
    .update({
      url: newUrl,
    })
    .eq(
      "id",
      mediaId
    );

  if (updateError) {
    // Remove newly uploaded file
    // if database update fails.
    await supabase.storage
      .from("products")
      .remove([
        fileName,
      ]);

    throw new Error(
      updateError.message
    );
  }

  // If this image is the cover,
  // update the main product image too.
  if (
    existingImage.is_cover
  ) {
    const {
      error: productError,
    } = await supabase
      .from("products")
      .update({
        image_url: newUrl,
      })
      .eq(
        "id",
        existingImage.product_id
      );

    if (productError) {
      throw new Error(
        productError.message
      );
    }
  }

  // Refresh pages
  revalidatePath(
    `/admin/edit/${existingImage.product_id}`
  );

  revalidatePath(
    `/products/${existingImage.product_id}`
  );

  return {
    success: true,
    url: newUrl,
  };
}


// ============================================
// UPDATE PRODUCT MEDIA ORDER
// ============================================

export async function updateProductMediaOrder(
  productId: number,
  orderedIds: number[]
) {
  try {
    for (
      let index = 0;
      index < orderedIds.length;
      index++
    ) {
      const { error } =
        await supabase
          .from("product_media")
          .update({
            sortorder: index,
          })
          .eq(
            "id",
            orderedIds[index]
          )
          .eq(
            "product_id",
            productId
          );

      if (error) {
        throw new Error(
          error.message
        );
      }
    }

    revalidatePath(
      `/admin/edit/${productId}`
    );

    revalidatePath(
      `/products/${productId}`
    );
  } catch (error) {
    console.error(
      "UPDATE MEDIA ORDER ERROR:",
      error
    );

    throw error;
  }
}

