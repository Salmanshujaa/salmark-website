"use server";

import { supabase } from "../../../lib/supabase";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";


async function uploadFile(
  file: File,
  folder: string
) {

  const ext =
    file.name.split(".").pop();


  const fileName =
    `${Date.now()}-${Math.random()}.${ext}`;



  const { error } =
    await supabase.storage
      .from(folder)
      .upload(
        fileName,
        file
      );



  if(error){

    throw new Error(
      error.message
    );

  }



  const { data } =
    supabase.storage
      .from(folder)
      .getPublicUrl(
        fileName
      );


  return data.publicUrl;

}









export async function createProduct(
  formData: FormData
) {



  const model_number =
    formData.get("model_number") as string;



  const name =
    formData.get("name") as string;





  // Check duplicate model

  const { data: existingProduct } =
    await supabase
      .from("products")
      .select("id")
      .eq(
        "model_number",
        model_number
      )
      .maybeSingle();



  if(existingProduct){

    throw new Error(
      `Product model ${model_number} already exists`
    );

  }







  const category_id =
    Number(
      formData.get("category_id")
    );





  const { data: categoryData, error: categoryError } =
    await supabase
      .from("categories")
      .select("name")
      .eq(
        "id",
        category_id
      )
      .single();




  if(categoryError){

    throw new Error(
      categoryError.message
    );

  }



  const category =
    categoryData.name;







  const description =
    formData.get("description") as string;







  // Product Attributes

  const attributes =
    formData.get("attributes")
      ? JSON.parse(
          formData.get("attributes") as string
        )
      : [];









  const price =
    Number(
      formData.get("price")
    );



  const min_order =
    Number(
      formData.get("min_order")
    );



  const stock =
    Number(
      formData.get("stock")
    );



  const status =
    formData.get("status") === "on";









  // Cover Image


  const coverImage =
    formData.get(
      "cover_image"
    ) as File;



  let image_url:string | null = null;




  if(
    coverImage &&
    coverImage.size > 0
  ){

    image_url =
      await uploadFile(
        coverImage,
        "products"
      );

  }









  // Create Product


  const { data: product, error } =
    await supabase
      .from("products")
      .insert({

        model_number,

        name,

        category,

        category_id,

        description,

        price,

        min_order,

        stock,

        status,

        image_url,

      })
      .select()
      .single();





  if(error){

    throw new Error(
      error.message
    );

  }









  // Save Product Attributes

  if(
    attributes &&
    attributes.length > 0
  ){


    const rows =
      attributes
      .filter(
        (item:any)=>
          item.name &&
          item.value
      )
      .map(
        (item:any)=>({

          product_id:
            product.id,

          attribute_name:
            item.name,

          attribute_value:
            item.value

        })
      );





    if(rows.length > 0){


      const { error: attributeError } =
        await supabase
          .from("product_attributes")
          .insert(rows);



      if(attributeError){

        throw new Error(
          attributeError.message
        );

      }


    }


  }









  // Save cover image

  if(image_url){


    const { error: mediaError } =
      await supabase
        .from("product_media")
        .insert({

          product_id:
            product.id,

          type:
            "image",

          url:
            image_url,

          is_cover:
            true

        });



    if(mediaError){

      throw new Error(
        mediaError.message
      );

    }


  }









  // Additional Images


  const images =
    formData.getAll(
      "images"
    ) as File[];




  for(
    const image of images
  ){


    if(
      image &&
      image.size > 0
    ){


      const url =
        await uploadFile(
          image,
          "products"
        );



      await supabase
        .from("product_media")
        .insert({

          product_id:
            product.id,

          type:
            "image",

          url,

          is_cover:
            false

        });


    }


  }









  // Video


  const video =
    formData.get(
      "video"
    ) as File;



  if(
    video &&
    video.size > 0
  ){


    const url =
      await uploadFile(
        video,
        "product-videos"
      );



    await supabase
      .from("product_media")
      .insert({

        product_id:
          product.id,

        type:
          "video",

        url,

        is_cover:
          false

      });


  }









  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");



  redirect(
    "/admin/products"
  );


}