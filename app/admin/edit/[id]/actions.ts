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





  if(updateError){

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





    await supabase
      .from("products")
      .update({

        image_url:
          data.publicUrl

      })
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