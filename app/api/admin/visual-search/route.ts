import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { generateImageEmbedding } from "../../../../services/clip.service";
import { supabase } from "../../../../lib/supabase";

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

    const body = await request.json();

    const imageUrl = body?.imageUrl;

    if (!imageUrl || typeof imageUrl !== "string") {
      return NextResponse.json(
        {
          error: "imageUrl is required",
        },
        {
          status: 400,
        }
      );
    }


    console.log(
      "========================================"
    );

    console.log(
      "VISUAL SEARCH"
    );

    console.log(
      "IMAGE:",
      imageUrl
    );

    console.log(
      "========================================"
    );


    // ============================================
    // Generate CLIP embedding
    // ============================================

    const embedding =
      await generateImageEmbedding(imageUrl);


    console.log(
      "QUERY EMBEDDING DIMENSIONS:",
      embedding.length
    );


    if (embedding.length !== 512) {
      throw new Error(
        `Expected 512 dimensions, got ${embedding.length}`
      );
    }


    // ============================================
    // Search Supabase / pgvector
    // ============================================

    const {
      data: matches,
      error: searchError,
    } = await supabase.rpc(
      "match_product_embeddings",
      {
        query_embedding: embedding,
        match_threshold: 0.0,
        match_count: 10,
      }
    );


    if (searchError) {
      console.error(
        "VISUAL SEARCH SUPABASE ERROR:",
        searchError
      );

      throw new Error(
        searchError.message
      );
    }


    // ============================================
    // Success
    // ============================================

    console.log(
      "MATCHES FOUND:",
      matches?.length ?? 0
    );

    console.log(
      "MATCH RESULTS:",
      matches
    );


    return NextResponse.json({
      success: true,

      query: {
        imageUrl,
        dimensions: embedding.length,
      },

      results:
        matches ?? [],
    });


  } catch (error) {

    console.error(
      "VISUAL SEARCH ERROR:",
      error
    );


    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Visual search failed",
      },
      {
        status: 500,
      }
    );

  }
}