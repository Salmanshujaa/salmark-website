import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { supabase } from "../../../../../lib/supabase";
import { generateImageEmbedding } from "../../../../../services/clip.service";

export async function POST(request: Request) {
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
    // REQUEST BODY
    // ============================================

    const body =
      await request.json().catch(() => ({}));

    const limit =
      typeof body?.limit === "number"
        ? Math.min(body.limit, 50)
        : 5;

    console.log(
      "========================================"
    );

    console.log(
      "LOCAL CLIP BULK INDEXING"
    );

    console.log(
      "BATCH SIZE:",
      limit
    );

    console.log(
      "========================================"
    );


    // ============================================
    // Get ALL products with images
    // ============================================

    const {
      data: products,
      error: productsError,
    } = await supabase
      .from("products")
      .select(`
        id,
        model_number,
        name,
        image_url
      `)
      .not("image_url", "is", null)
      .order("id", {
        ascending: true,
      });

    if (productsError) {
      throw new Error(
        `Supabase products error: ${productsError.message}`
      );
    }

    if (!products || products.length === 0) {
      return NextResponse.json({
        success: true,
        completed: true,
        total: 0,
        processed: 0,
        successCount: 0,
        skippedCount: 0,
        failedCount: 0,
        pending: 0,
        results: [],
      });
    }


    // ============================================
    // Get existing embeddings
    // ============================================

    const {
      data: existingEmbeddings,
      error: embeddingsError,
    } = await supabase
      .from("product_embeddings")
      .select(`
        product_id,
        image_url,
        embedding
      `);

    if (embeddingsError) {
      throw new Error(
        `Supabase embeddings error: ${embeddingsError.message}`
      );
    }


    // ============================================
    // Build map of VALID CLIP embeddings
    // ============================================

    const validEmbeddingMap =
      new Map<number, string>();

    for (
      const item of existingEmbeddings || []
    ) {

      if (
        !item.embedding ||
        !item.image_url
      ) {
        continue;
      }

      let dimensions = 0;

      if (
        Array.isArray(item.embedding)
      ) {

        dimensions =
          item.embedding.length;

      } else if (
        typeof item.embedding === "string"
      ) {

        const cleaned =
          item.embedding
            .replace(/^\[/, "")
            .replace(/\]$/, "")
            .trim();

        if (cleaned) {

          dimensions =
            cleaned.split(",").length;

        }

      }

      if (
        dimensions === 512
      ) {

        validEmbeddingMap.set(
          item.product_id,
          item.image_url
        );

      }

    }


    console.log(
      "VALID CLIP EMBEDDINGS:",
      validEmbeddingMap.size
    );


    // ============================================
    // Find products that need CLIP indexing
    // ============================================

    const pendingProducts =
      products.filter(
        (product) => {

          const indexedImage =
            validEmbeddingMap.get(
              product.id
            );

          return (
            !indexedImage ||
            indexedImage !==
              product.image_url
          );

        }
      );


    console.log(
      "TOTAL PRODUCTS:",
      products.length
    );

    console.log(
      "PENDING PRODUCTS:",
      pendingProducts.length
    );


    // ============================================
    // Completed
    // ============================================

    if (
      pendingProducts.length === 0
    ) {

      return NextResponse.json({

        success: true,

        completed: true,

        total:
          products.length,

        indexed:
          products.length,

        pending: 0,

        processed: 0,

        successCount: 0,

        skippedCount: 0,

        failedCount: 0,

        progress: 100,

        results: [],

      });

    }


    // ============================================
    // Take next batch
    // ============================================

    const batch =
      pendingProducts.slice(
        0,
        limit
      );

    const results: any[] = [];

    let successCount = 0;
    let failedCount = 0;


    // ============================================
    // Process batch
    // ============================================

    for (
      const product of batch
    ) {

      console.log("");
      console.log(
        "----------------------------------------"
      );

      console.log(
        "PROCESSING PRODUCT:",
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
        "----------------------------------------"
      );


      try {

        if (!product.image_url) {
          throw new Error(
            "Product has no image URL"
          );
        }


        // ========================================
        // Generate local CLIP embedding
        // ========================================

        const embedding =
          await generateImageEmbedding(
            product.image_url
          );


        if (
          embedding.length !== 512
        ) {

          throw new Error(
            `Invalid CLIP embedding dimensions: ${embedding.length}`
          );

        }


        // ========================================
        // Save embedding
        // ========================================

        const {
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
          );


        if (saveError) {

          throw new Error(
            `Save embedding failed: ${saveError.message}`
          );

        }


        successCount++;


        results.push({

          product_id:
            product.id,

          model_number:
            product.model_number,

          status:
            "success",

          dimensions:
            512,

        });


        console.log(
          "✓ SUCCESS:",
          product.model_number
        );


      } catch (error) {

        const message =
          error instanceof Error
            ? error.message
            : String(error);


        failedCount++;


        results.push({

          product_id:
            product.id,

          model_number:
            product.model_number,

          status:
            "failed",

          error:
            message,

        });


        console.error(
          "✗ FAILED:",
          product.model_number,
          message
        );

      }

    }


    // ============================================
    // Calculate progress
    // ============================================

    const indexedCount =
      products.length -
      pendingProducts.length +
      successCount;


    const remaining =
      Math.max(
        pendingProducts.length -
          batch.length,
        0
      );


    const progress =
      products.length > 0
        ? Math.round(
            (
              indexedCount /
              products.length
            ) * 100
          )
        : 100;


    const completed =
      remaining === 0;


    // ============================================
    // Final response
    // ============================================

    return NextResponse.json({

      success: true,

      completed,

      total:
        products.length,

      indexed:
        indexedCount,

      pending:
        remaining,

      processed:
        batch.length,

      successCount,

      skippedCount:
        0,

      failedCount,

      progress,

      results,

    });


  } catch (error) {

    console.error(
      "LOCAL CLIP BULK FATAL ERROR:",
      error
    );


    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Bulk CLIP indexing failed",
      },
      {
        status: 500,
      }
    );

  }
}