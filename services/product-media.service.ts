import { supabase } from "../lib/supabase";


// Get all media for product
export async function getProductMedia(
  productId: number
) {

  const { data, error } =
    await supabase
      .from("product_media")
      .select("*")
      .eq(
        "product_id",
        productId
      )
      .order(
        "sort_order",
        {
          ascending: true,
        }
      );


  if (error) {
    throw new Error(error.message);
  }


  return data || [];

}







// Upload product media
export async function uploadProductMedia(
  file: File,
  productId: number,
  type: "image" | "video",
  isCover: boolean = false
) {


  const fileName =
    `${Date.now()}-${file.name}`;



  const folder =
    type === "video"
      ? "product-videos"
      : "product-images";




  const { error: uploadError } =
    await supabase.storage
      .from(folder)
      .upload(
        fileName,
        file
      );



  if (uploadError) {
    throw new Error(
      uploadError.message
    );
  }






  const { data } =
    supabase.storage
      .from(folder)
      .getPublicUrl(
        fileName
      );




  const url =
    data.publicUrl;







  // If new cover image
  // remove old cover

  if (
    isCover &&
    type === "image"
  ) {


    await supabase
      .from("product_media")
      .update({
        is_cover:false
      })
      .eq(
        "product_id",
        productId
      )
      .eq(
        "type",
        "image"
      );


  }






  const { data: media, error } =
    await supabase
      .from("product_media")
      .insert({

        product_id:
          productId,

        type,

        url,

        is_cover:
          isCover,

      })
      .select()
      .single();




  if (error) {
    throw new Error(
      error.message
    );
  }




  return media;

}









// Delete media
export async function deleteProductMedia(
  id:number
) {


  const { error } =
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



  return true;

}









// Set image as cover

export async function setProductCover(
  id:number,
  productId:number
) {



  await supabase
    .from("product_media")
    .update({
      is_cover:false
    })
    .eq(
      "product_id",
      productId
    )
    .eq(
      "type",
      "image"
    );




  const { data,error } =
    await supabase
      .from("product_media")
      .update({
        is_cover:true
      })
      .eq(
        "id",
        id
      )
      .select()
      .single();




  if(error){
    throw new Error(
      error.message
    );
  }




  return data;

}