import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { GoogleGenAI } from "@google/genai";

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

    const { imageUrl } = body;

    if (!imageUrl) {
      return NextResponse.json(
        {
          error: "Image URL is required",
        },
        {
          status: 400,
        }
      );
    }


    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        {
          error: "GEMINI_API_KEY is not configured",
        },
        {
          status: 500,
        }
      );
    }


    // ============================================
    // Download image
    // ============================================

    const imageResponse = await fetch(imageUrl);

    if (!imageResponse.ok) {
      throw new Error(
        "Could not download image"
      );
    }


    const imageBuffer =
      await imageResponse.arrayBuffer();

    const base64Image =
      Buffer.from(imageBuffer).toString("base64");

    const contentType =
      imageResponse.headers.get(
        "content-type"
      ) || "image/jpeg";


    // ============================================
    // Gemini
    // ============================================

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });


    const response =
      await ai.models.embedContent({
        model: "gemini-embedding-2",

        contents: [
          {
            parts: [
              {
                inlineData: {
                  mimeType: contentType,
                  data: base64Image,
                },
              },
            ],
          },
        ],

        config: {
          outputDimensionality: 768,
        },
      });


    // ============================================
    // Get embedding
    // ============================================

    const embedding =
      response.embeddings?.[0]?.values;


    if (
      !embedding ||
      embedding.length === 0
    ) {
      throw new Error(
        "Gemini did not return an embedding"
      );
    }


    console.log(
      "GEMINI EMBEDDING SUCCESS:",
      embedding.length
    );


    return NextResponse.json({
      success: true,
      embedding,
      dimensions: embedding.length,
    });


  } catch (error) {

    console.error(
      "GEMINI EMBEDDING ERROR:",
      error
    );


    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : String(error),
      },
      {
        status: 500,
      }
    );

  }
}