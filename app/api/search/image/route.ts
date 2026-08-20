import { NextResponse } from "next/server";
import { generateImageEmbedding } from "../../../../services/clip.service";
import { supabase } from "../../../../lib/supabase";

export async function POST(
  request: Request
) {
  try {
    // ============================================
    // Read uploaded image
    // ============================================

    const formData =
      await request.formData();

    const file =
      formData.get("image");


    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          error:
            "Please upload an image",
        },
        {
          status: 400,
        }
      );
    }


    if (
      !file.type.startsWith("image/")
    ) {
      return NextResponse.json(
        {
          error:
            "Uploaded file must be an image",
        },
        {
          status: 400,
        }
      );
    }


    // ============================================
    // Convert image to data URL
    // ============================================

    const arrayBuffer =
      await file.arrayBuffer();

    const base64Image =
      Buffer.from(
        arrayBuffer
      ).toString("base64");

    const imageDataUrl =
      `data:${file.type};base64,${base64Image}`;


    console.log(
      "========================================"
    );

    console.log(
      "VISUAL SEARCH"
    );

    console.log(
      "FILE:",
      file.name
    );

    console.log(
      "TYPE:",
      file.type
    );

    console.log(
      "SIZE:",
      file.size
    );

    console.log(
      "========================================"
    );


    // ============================================
    // Generate LOCAL CLIP embedding
    // ============================================

    const embedding =
      await generateImageEmbedding(
        imageDataUrl
      );


    if (
      embedding.length !== 512
    ) {
      throw new Error(
        `Expected 512 dimensions, got ${embedding.length}`
      );
    }


    console.log(
      "QUERY EMBEDDING DIMENSIONS:",
      embedding.length
    );


    // ============================================
    // Search Supabase
    // ============================================

    const {
      data: rawProducts,
      error: searchError,
    } =
      await supabase.rpc(
        "match_product_embeddings",
        {
          query_embedding:
            embedding,

          match_threshold:
            0.0,

          match_count:
            20,
        }
      );


    if (searchError) {

      console.error(
        "IMAGE SEARCH SUPABASE ERROR:",
        searchError
      );

      throw new Error(
        searchError.message
      );
    }


    console.log(
      "RAW MATCH RESULTS:",
      rawProducts
    );


    // ============================================
    // Normalize result shape
    //
    // Supports both:
    // id
    // product_id
    // ============================================

    const products =
      (rawProducts || [])
        .map((item: any) => {

          const productId =
            item.id ??
            item.product_id;


          return {

            id:
              productId,

            model_number:
              item.model_number ?? "",

            name:
              item.name ?? "",

            category:
              item.category ?? "",

            price:
              item.price ?? 0,

            image_url:
              item.image_url ?? "",

            min_order:
              item.min_order ?? 0,

            similarity:
              Number(
                item.similarity ?? 0
              ),

          };

        })
        .filter(
          (item: any) =>
            Number.isFinite(
              Number(item.id)
            )
        );


    console.log(
      "NORMALIZED MATCH RESULTS:",
      products
    );


    console.log(
      "MATCHES FOUND:",
      products.length
    );


    // ============================================
    // Return results
    // ============================================

    return NextResponse.json({

      success:
        true,

      count:
        products.length,

      results:
        products,

    });


  } catch (error) {

    console.error(
      "IMAGE SEARCH ERROR:",
      error
    );


    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Image search failed",
      },
      {
        status: 500,
      }
    );

  }
}