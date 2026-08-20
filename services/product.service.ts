import { supabase } from "../lib/supabase";



// ======================================================
// Get products + search + pagination
// ======================================================

export async function getProducts(
  search?: string,
  page: number = 1,
  limit: number = 50
) {

  const from =
    (page - 1) * limit;

  const to =
    from + limit - 1;


  let query =
    supabase
      .from("products")
      .select(
        `
        id,
        model_number,
        name,
        category,
        category_id,
        description,
        price,
        stock,
        status,
        image_url,
        min_order,
        created_at
        `,
        {
          count: "exact"
        }
      );


  if (
    search &&
    search.trim() !== ""
  ) {

    const cleanSearch =
      search
        .trim()
        .replace(/\s+/g, " ");


    query =
      query.or(
        `
        model_number.ilike.%${cleanSearch}%,
        name.ilike.%${cleanSearch}%,
        category.ilike.%${cleanSearch}%,
        description.ilike.%${cleanSearch}%
        `
      );
  }


  const {
    data,
    error,
    count
  } =
    await query
      .order(
        "id",
        {
          ascending: false
        }
      )
      .range(
        from,
        to
      );


  if (error) {

    console.error(
      "GET PRODUCTS ERROR:",
      error
    );


    throw new Error(
      error.message
    );
  }


  return {

    products:
      data || [],

    total:
      count || 0

  };

}



// ======================================================
// Get single product
// Media + Attributes + Variants
// ======================================================

export async function getProductById(
  id: number
) {

  const {
    data,
    error
  } =
    await supabase
      .from("products")
      .select(
        `
        id,
        model_number,
        name,
        category,
        category_id,
        description,
        price,
        stock,
        status,
        image_url,
        min_order,
        created_at,

        product_media(
          id,
          type,
          url,
          is_cover
        ),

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

        `
      )
      .eq(
        "id",
        id
      )
      .single();


  if (error) {

    console.error(
      "GET PRODUCT ERROR:",
      error
    );


    throw new Error(
      error.message
    );
  }


  return data;

}



// ======================================================
// Get Similar Products
// Same category - exclude current product
// ======================================================

export async function getSimilarProducts(
  productId: number,
  category: string,
  limit: number = 4
) {

  const {
    data,
    error
  } =
    await supabase
      .from("products")
      .select(
        `
        id,
        model_number,
        name,
        price,
        image_url,
        category,
        min_order
        `
      )
      .eq(
        "category",
        category
      )
      .neq(
        "id",
        productId
      )
      .limit(
        limit
      );


  if (error) {

    console.error(
      "GET SIMILAR PRODUCTS ERROR:",
      error
    );


    throw new Error(
      error.message
    );
  }


  return data || [];

}



// ======================================================
// Create product
// ======================================================

export async function createProduct(
  product: {
    model_number: string;
    name: string;
    category: string;
    category_id: number;
    description?: string;
    price: number;
    stock: number;
    status: boolean;
    image_url?: string;
    min_order: number;
  }
) {

  const {
    data,
    error
  } =
    await supabase
      .from("products")
      .insert(product)
      .select()
      .single();


  if (error) {

    throw new Error(
      error.message
    );
  }


  return data;

}



// ======================================================
// Update product
// ======================================================

export async function updateProduct(
  id: number,
  product: {
    model_number: string;
    name: string;
    category: string;
    category_id: number;
    description?: string;
    price: number;
    stock: number;
    status: boolean;
    image_url?: string;
    min_order: number;
  }
) {

  const {
    data,
    error
  } =
    await supabase
      .from("products")
      .update(product)
      .eq(
        "id",
        id
      )
      .select()
      .single();


  if (error) {

    throw new Error(
      error.message
    );
  }


  return data;

}



// ======================================================
// Delete product
// ======================================================

export async function deleteProduct(
  id: number
) {

  const {
    error
  } =
    await supabase
      .from("products")
      .delete()
      .eq(
        "id",
        id
      );


  if (error) {

    throw new Error(
      error.message
    );
  }


  return true;

}



// ======================================================
// Get Featured Products
// ======================================================

export async function getFeaturedProducts(
  limit: number = 8
) {

  const {
    data,
    error
  } =
    await supabase
      .from("products")
      .select(
        `
        id,
        model_number,
        name,
        category,
        price,
        image_url,
        min_order
        `
      )
      .eq(
        "featured",
        true
      )
      .limit(
        limit
      );


  if (error) {

    console.error(
      "GET FEATURED PRODUCTS ERROR:",
      error
    );


    throw new Error(
      error.message
    );
  }


  return data || [];

}



// ======================================================
// Get New Arrivals
// ======================================================

export async function getNewArrivals(
  limit: number = 8
) {

  const {
    data,
    error
  } =
    await supabase
      .from("products")
      .select(
        `
        id,
        model_number,
        name,
        category,
        price,
        image_url,
        min_order
        `
      )
      .order(
        "created_at",
        {
          ascending: false
        }
      )
      .limit(
        limit
      );


  if (error) {

    console.error(
      "GET NEW ARRIVALS ERROR:",
      error
    );


    throw new Error(
      error.message
    );
  }


  return data || [];

}