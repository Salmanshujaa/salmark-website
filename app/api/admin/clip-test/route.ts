import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import {
  generateImageEmbedding,
} from "../../../../services/clip.service";


export async function POST(
  request: Request
) {

  try {

    // =========================
    // AUTH CHECK
    // =========================

    const cookieStore = await cookies();

    const supabase = createServerClient(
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
    } = await supabase.auth.getUser();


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


    // =========================
    // REQUEST BODY
    // =========================

    const body =
      await request.json();


    const imageUrl =
      body.imageUrl;


    if (!imageUrl) {

      return NextResponse.json(
        {
          error:
            "imageUrl is required",
        },
        {
          status: 400,
        }
      );

    }


    console.log(
      "CLIP TEST IMAGE:",
      imageUrl
    );


    // =========================
    // GENERATE EMBEDDING
    // =========================

    const embedding =
      await generateImageEmbedding(
        imageUrl
      );


    console.log(
      "CLIP TEST DIMENSIONS:",
      embedding.length
    );


    // =========================
    // RESPONSE
    // =========================

    return NextResponse.json({

      success: true,

      dimensions:
        embedding.length,

      firstValues:
        embedding.slice(
          0,
          10
        ),

    });


  } catch (error) {

    console.error(
      "CLIP TEST ERROR:",
      error
    );


    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "CLIP test failed",
      },
      {
        status: 500,
      }
    );

  }

}