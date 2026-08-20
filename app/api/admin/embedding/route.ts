import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { supabase } from "../../../../lib/supabase";
import { generateImageEmbedding } from "../../../../services/clip.service";

export async function POST() {
  try {
    // ============================================
    // AUTH CHECK
    // ============================================

    const cookieStore = await cookies();

    const authSupabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },

          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(
                ({ name, value, options }) => {
                  cookieStore.set(
                    name,
                    value,
                    options
                  );
                }
              );
            } catch {
              // Ignore cookie errors
            }
          },
        },
      }
    );

    const {
      data: { user },
    } = await authSupabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    // ============================================
    // Get product #89
    // ============================================

    const {
      data: product,
      error: productError,
    } = await supabase
      .from("products")
      .select(
        `
        id,
        model_number,
        name,
        image_url
        `
      )
      .eq("id", 89)
      .single();

    if (productError) {
      console.error(
        "GET PRODUCT ERROR:",
        productError
      );

      throw new Error(
        productError.message
      );
    }

    if (!product) {
      throw new Error(
        "Product #89 was not found"
      );
    }

    if (!product.image_url) {
      throw new Error(
        "Product #89 does not have an image"
      );
    }

    // ============================================
    // Log product
    // ============================================

    console.log(
      "================================="
    );

    console.log(
      "CLIP EMBEDDING PRODUCT:",
      product.id
    );

    console.log(
      "MODEL:",
      product.model_number
    );

    console.log(
      "IMAGE:",
      product.image_url
    );

    console.log(
      "================================="
    );

    // ============================================
    // Generate LOCAL CLIP embedding
    // ============================================

    console.log(
      "Generating LOCAL CLIP embedding..."
    );

    const embedding =
      await generateImageEmbedding(
        product.image_url
      );

    // ============================================
    // Verify dimensions
    // ============================================

    console.log(
      "CLIP EMBEDDING DIMENSIONS:",
      embedding.length
    );

    if (
      embedding.length !== 512
    ) {
      throw new Error(
        `Unexpected CLIP embedding dimensions: ${embedding.length}. Expected 512.`
      );
    }

    // ============================================
    // Save to Supabase
    // ============================================

    console.log(
      "Saving CLIP embedding to Supabase..."
    );

    const {
      data: savedEmbedding,
      error: saveError,
    } = await supabase
      .from("product_embeddings")
      .upsert(
        {
          product_id:
            product.id,

          image_url:
            product.image_url,

          embedding:
            embedding,

          updated_at:
            new Date().toISOString(),
        },
        {
          onConflict:
            "product_id,image_url",
        }
      )
      .select()
      .single();

    if (saveError) {
      console.error(
        "SAVE EMBEDDING ERROR:",
        saveError
      );

      throw new Error(
        saveError.message
      );
    }

    // ============================================
    // Success
    // ============================================

    console.log(
      "================================="
    );

    console.log(
      "CLIP EMBEDDING SAVED SUCCESSFULLY"
    );

    console.log(
      "PRODUCT:",
      product.model_number
    );

    console.log(
      "DIMENSIONS:",
      embedding.length
    );

    console.log(
      "================================="
    );

    return NextResponse.json({
      success: true,

      message:
        "Local CLIP embedding generated and saved successfully",

      product: {
        id:
          product.id,

        model_number:
          product.model_number,

        name:
          product.name,

        image_url:
          product.image_url,
      },

      embedding: {
        dimensions:
          embedding.length,

        saved:
          !!savedEmbedding,
      },
    });

  } catch (error) {
    console.error(
      "CLIP EMBEDDING API ERROR:",
      error
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate CLIP product embedding",
      },
      {
        status: 500,
      }
    );
  }
}