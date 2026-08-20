import { supabase } from "../lib/supabase";


// Get all categories
export async function getCategories() {

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name", { ascending: true });


  if (error) {
    throw new Error(error.message);
  }


  return data;
}



// Get category by id
export async function getCategoryById(
  id: string
) {

  const { data, error } =
    await supabase
      .from("categories")
      .select("*")
      .eq("id", id)
      .single();


  if (error) {
    throw new Error(error.message);
  }


  return data;
}



// Upload category image
export async function uploadCategoryImage(
  file: File
) {

  const fileName =
    `${Date.now()}-${file.name}`;


  const { error } =
    await supabase.storage
      .from("category-images")
      .upload(
        fileName,
        file
      );


  if (error) {
    throw new Error(error.message);
  }


  const { data } =
    supabase.storage
      .from("category-images")
      .getPublicUrl(fileName);


  return data.publicUrl;
}



// Create new category
export async function createCategory(
  name: string,
  image_url: string
) {

  const { data, error } =
    await supabase
      .from("categories")
      .insert({
        name,
        image_url
      })
      .select()
      .single();


  if (error) {
    throw new Error(error.message);
  }


  return data;
}



// Update category image/name
export async function updateCategory(
  id: string,
  values: {
    name?: string;
    image_url?: string;
  }
) {

  const { data, error } =
    await supabase
      .from("categories")
      .update(values)
      .eq("id", id)
      .select()
      .single();


  if (error) {
    throw new Error(error.message);
  }


  return data;
}