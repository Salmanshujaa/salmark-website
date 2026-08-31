import { supabase } from "../lib/supabase";


// ======================================================
// Get Hero Slides
// ======================================================

export async function getHeroSlides() {


  const {
    data,
    error
  } =
  await supabase
    .from("website_slides")
    .select(
      `
      id,
      title,
      text,
      image_url,
      display_order
      `
    )
    .order(
      "display_order",
      {
        ascending:true
      }
    );



  if(error){

    console.error(
      "GET HERO SLIDES ERROR:",
      error
    );

    throw new Error(
      error.message
    );

  }



  return data || [];

}