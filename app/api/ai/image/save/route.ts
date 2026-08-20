import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabase } from "../../../../../lib/supabase";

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

    const {
      productId,
      imageUrl,
    } = body;

    if (!productId) {
      return NextResponse.json(
        {
          error: "Product ID is required",
        },
        {
          status: 400,
        }
      );
    }

    if (!imageUrl) {
      return NextResponse.json(
        {
          error: "Image is required",
        },
        {
          status: 400,
        }
      );
    }

    // ============================================
    // VALIDATE GENERATED IMAGE
    // ============================================

    if (!imageUrl.startsWith("data:image/")) {
      return NextResponse.json(
        {
          error:
            "Invalid generated image format",
        },
        {
          status: 400,
        }
      );
    }

    const match = imageUrl.match(
      /^data:(image\/[^;]+);base64,(.+)$/
    );

    if (!match) {
      return NextResponse.json(
        {
          error:
            "Could not process generated image",
        },
        {
          status: 400,
        }
      );
    }

    const contentType = match[1];
    const base64Data = match[2];

    const imageBuffer =
      Buffer.from(base64Data, "base64");

    // ============================================
    // CREATE UNIQUE FILENAME
    // ============================================

    const extension =
      contentType === "image/png"
        ? "png"
        : contentType === "image/webp"
        ? "webp"
        : "jpg";

    const fileName =
      `ai-${Date.now()}-${Math.random()
        .toString(36)
        .substring(2, 10)}.${extension}`;

    // ============================================
    // UPLOAD IMAGE
    // ============================================

    const {
      error: uploadError,
    } = await supabase.storage
      .from("products")
      .upload(
        fileName,
        imageBuffer,
        {
          contentType,
          upsert: false,
        }
      );

    if (uploadError) {
      console.error(
        "AI IMAGE UPLOAD ERROR:",
        uploadError
      );

      return NextResponse.json(
        {
          error:
            uploadError.message,
        },
        {
          status: 500,
        }
      );
    }

    // ============================================
    // GET PUBLIC URL
    // ============================================

    const {
      data: publicUrlData,
    } = supabase.storage
      .from("products")
      .getPublicUrl(fileName);

    const publicUrl =
      publicUrlData.publicUrl;

    if (!publicUrl) {
      throw new Error(
        "Could not create public image URL"
      );
    }

    // ============================================
    // UPDATE PRODUCT
    // ============================================

    const {
      error: updateError,
    } = await supabase
      .from("products")
      .update({
        image_url: publicUrl,
      })
      .eq(
        "id",
        productId
      );

    if (updateError) {
      console.error(
        "AI IMAGE PRODUCT UPDATE ERROR:",
        updateError
      );

      return NextResponse.json(
        {
          error:
            updateError.message,
        },
        {
          status: 500,
        }
      );
    }

    // ============================================
    // SUCCESS
    // ============================================

    return NextResponse.json({
      success: true,
      imageUrl: publicUrl,
    });

  } catch (error) {
    console.error(
      "SAVE AI IMAGE ERROR:",
      error
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to save AI image",
      },
      {
        status: 500,
      }
    );
  }
}