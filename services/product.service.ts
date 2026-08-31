 
import { supabase } from "../lib/supabase";

// ======================================================
// Product Types
// ======================================================

export type ProductCategory = {
  id?: number;
  name?: string | null;
  name_ar?: string | null;
};

export type ProductWithCategory = {
  id: number;
  model_number: string;

  name: string;
  name_ar?: string | null;

  category: string;
  category_ar?: string | null;
  category_id?: number | null;

  description?: string | null;
  description_ar?: string | null;

  price: number;
  stock?: number | null;
  status?: boolean | null;
  is_active?: boolean | null;

  image_url: string | null;
  min_order: number;

  created_at?: string | null;

  categories?: ProductCategory | null;

  [key: string]: any;
};


// ======================================================
// Normalize Product
// Convert categories.name / categories.name_ar
// into category / category_ar
// ======================================================

function normalizeProduct(
  product: ProductWithCategory
): ProductWithCategory {

  const categoryRelation =
    product.categories;

  const categoryName =
    categoryRelation &&
    typeof categoryRelation === "object"
      ? categoryRelation.name
      : null;

  const categoryNameAr =
    categoryRelation &&
    typeof categoryRelation === "object"
      ? categoryRelation.name_ar
      : null;

  return {
    ...product,

    category:
      product.category ||
      categoryName ||
      "",

    category_ar:
      product.category_ar ||
      categoryNameAr ||
      null,
  };
}


// ======================================================
// Normalize Products
// ======================================================

function normalizeProducts(
  products: ProductWithCategory[] | null
): ProductWithCategory[] {

  return (
    products || []
  ).map(
    normalizeProduct
  );
}


// ======================================================
// Get products + search + pagination
// ======================================================

export async function getProducts(
  search?: string,
  page: number = 1,
  limit: number = 50,
  filters?: {
    category_id?: number;
    min_price?: number;
    max_price?: number;
    status?: boolean;
  }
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
        name_ar,

        category,
        category_id,

        description,
        description_ar,

        price,
        stock,
        status,
        image_url,
        is_active,
        min_order,
        created_at,

        categories(
          id,
          name,
          name_ar
        )
        `,
        {
          count: "exact",
        }
      )
      .eq(
        "is_active",
        true
      );


  // ====================================================
  // Search
  // ====================================================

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
        "model_number.ilike.%" +
        cleanSearch +
        "%,name.ilike.%" +
        cleanSearch +
        "%,name_ar.ilike.%" +
        cleanSearch +
        "%,category.ilike.%" +
        cleanSearch +
        "%,description.ilike.%" +
        cleanSearch +
        "%,description_ar.ilike.%" +
        cleanSearch +
        "%"
      );
  }


  // ====================================================
  // Filters
  // ====================================================

  if (
    filters?.category_id !== undefined
  ) {

    query =
      query.eq(
        "category_id",
        filters.category_id
      );
  }


  if (
    filters?.status !== undefined
  ) {

    query =
      query.eq(
        "status",
        filters.status
      );
  }


  if (
    filters?.min_price !== undefined
  ) {

    query =
      query.gte(
        "price",
        filters.min_price
      );
  }


  if (
    filters?.max_price !== undefined
  ) {

    query =
      query.lte(
        "price",
        filters.max_price
      );
  }


  // ====================================================
  // Execute
  // ====================================================

  const {
    data,
    error,
    count,
  } =
    await query
      .order(
        "id",
        {
          ascending: false,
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
      normalizeProducts(
        data as ProductWithCategory[] | null
      ),

    total:
      count || 0,
  };
}


// ======================================================
// Get single product
// Media + Attributes + Variants + Category
// ======================================================

export async function getProductById(
  id: number
) {

  const {
    data,
    error,
  } =
    await supabase
      .from("products")
      .select(
        `
        id,
        model_number,

        name,
        name_ar,

        category,
        category_id,

        description,
        description_ar,

        price,
        stock,
        status,
        image_url,
        min_order,
        created_at,

        categories(
          id,
          name,
          name_ar
        ),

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


  return normalizeProduct(
    data as ProductWithCategory
  );
}


// ======================================================
// Get Similar Products
// Same category_id - exclude current product
// ======================================================

export async function getSimilarProducts(
  productId: number,
  categoryId: number,
  limit: number = 4
) {

  const {
    data,
    error,
  } =
    await supabase
      .from("products")
      .select(
        `
        id,
        model_number,

        name,
        name_ar,

        price,
        image_url,

        category,
        category_id,

        min_order,

        categories(
          id,
          name,
          name_ar
        )
        `
      )
      .eq(
        "category_id",
        categoryId
      )
      .neq(
        "id",
        productId
      )
      .eq(
        "is_active",
        true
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


  return normalizeProducts(
    data as ProductWithCategory[] | null
  );
}


// ======================================================
// Create Product
// ======================================================

export async function createProduct(
  product: {
    model_number: string;

    name: string;
    name_ar?: string;

    category: string;
    category_id: number;

    description?: string;
    description_ar?: string;

    price: number;
    stock: number;
    status: boolean;

    image_url?: string;

    min_order: number;
  }
) {

  const {
    data,
    error,
  } =
    await supabase
      .from("products")
      .insert(
        product
      )
      .select()
      .single();


  if (error) {

    console.error(
      "CREATE PRODUCT ERROR:",
      error
    );

    throw new Error(
      error.message
    );
  }


  return data;
}


// ======================================================
// Update Product
// ======================================================

export async function updateProduct(
  id: number,
  product: {
    model_number: string;

    name: string;
    name_ar?: string;

    category: string;
    category_id: number;

    description?: string;
    description_ar?: string;

    price: number;
    stock: number;
    status: boolean;

    image_url?: string;

    min_order: number;
  }
) {

  const {
    data,
    error,
  } =
    await supabase
      .from("products")
      .update(
        product
      )
      .eq(
        "id",
        id
      )
      .select()
      .single();


  if (error) {

    console.error(
      "UPDATE PRODUCT ERROR:",
      error
    );

    throw new Error(
      error.message
    );
  }


  return data;
}


// ======================================================
// Delete Product
// ======================================================

export async function deleteProduct(
  id: number
) {

  const {
    error,
  } =
    await supabase
      .from("products")
      .delete()
      .eq(
        "id",
        id
      );


  if (error) {

    console.error(
      "DELETE PRODUCT ERROR:",
      error
    );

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
    error,
  } =
    await supabase
      .from("products")
      .select(
        `
        id,
        model_number,

        name,
        name_ar,

        category,
        category_id,

        price,
        image_url,
        min_order,

        categories(
          id,
          name,
          name_ar
        )
        `
      )
      .eq(
        "featured",
        true
      )
      .eq(
        "is_active",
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


  return normalizeProducts(
    data as ProductWithCategory[] | null
  );
}


// ======================================================
// Get New Arrivals
// ======================================================

export async function getNewArrivals(
  limit: number = 8
) {

  const {
    data,
    error,
  } =
    await supabase
      .from("products")
      .select(
        `
        id,
        model_number,

        name,
        name_ar,

        category,
        category_id,

        price,
        image_url,
        min_order,

        categories(
          id,
          name,
          name_ar
        )
        `
      )
      .eq(
        "is_active",
        true
      )
      .order(
        "created_at",
        {
          ascending: false,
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


  return normalizeProducts(
    data as ProductWithCategory[] | null
  );
}


// ======================================================
// Get Categories
// ======================================================

export async function getCategories() {

  const {
    data,
    error,
  } =
    await supabase
      .from("categories")
      .select(
        `
        id,
        name,
        name_ar
        `
      )
      .order(
        "name",
        {
          ascending: true,
        }
      );


  if (error) {

    console.error(
      "GET CATEGORIES ERROR:",
      error
    );

    throw new Error(
      error.message
    );
  }


  return data || [];
}
 
