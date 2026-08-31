import { supabase } from "../lib/supabase";


export async function getWebsiteContent(
  section:string
){

  const {
    data,
    error
  } =
  await supabase
    .from("website_content")
    .select("*")
    .eq(
      "section",
      section
    )
    .single();



  if(error){

    console.log(
      "CONTENT ERROR:",
      error
    );

    return null;

  }


  return data;

}