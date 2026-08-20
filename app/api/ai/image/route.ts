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

    const {
      productName,
      category,
      imageUrl,
    } = body;

    if (!imageUrl) {
      return NextResponse.json(
        {
          error: "Product image is required",
        },
        {
          status: 400,
        }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY is not configured",
        },
        {
          status: 500,
        }
      );
    }

    // Download original product image
    const imageResponse = await fetch(
      imageUrl
    );

    if (!imageResponse.ok) {
      throw new Error(
        "Could not download the original product image"
      );
    }

    const imageBuffer =
      await imageResponse.arrayBuffer();

    const base64Image =
      Buffer.from(imageBuffer).toString(
        "base64"
      );

    const contentType =
      imageResponse.headers.get(
        "content-type"
      ) || "image/jpeg";

    const ai = new GoogleGenAI({
      apiKey:
        process.env.GEMINI_API_KEY,
    });

    const prompt = `
You are a professional commercial product photographer
and e-commerce image editor.

We sell wholesale jewelry and accessories.

The attached image contains the REAL product that must
remain visually identical.

Product name:
${productName || "Jewelry accessory"}

Category:
${category || "Jewelry"}

Create a professional commercial product photograph
using the attached product as the exact reference.

CRITICAL REQUIREMENTS:

- Preserve the exact product design.
- Preserve the exact shape.
- Preserve the exact colors.
- Preserve the exact proportions.
- Preserve all visible details.
- Do not redesign the product.
- Do not add extra jewelry.
- Do not remove parts of the product.
- Do not change the number of pieces.
- Do not invent gemstones or materials.
- Do not add a person wearing the product.
- Do not add hands.
- Do not change the actual product.

Only improve the PRESENTATION.

Improve:
- lighting
- sharpness
- product positioning
- background
- shadows
- overall commercial photography quality

Use a clean premium studio-style background
suitable for a professional wholesale jewelry catalog.

The final image should look like a real professional
product photograph, not an illustration or cartoon.

Return ONLY the generated image.
`;

    /*
     * Image generation model
     *
     * We intentionally keep this call isolated here
     * so the model can be changed easily if Google's
     * available image model changes.
     */

    const response =
      await ai.models.generateContent({
        model: "gemini-2.0-flash-exp",
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType: contentType,
                  data: base64Image,
                },
              },
              {
                text: prompt,
              },
            ],
          },
        ],
      });

    const parts =
      response.candidates?.[0]?.content
        ?.parts || [];

    const imagePart = parts.find(
      (part: any) =>
        part.inlineData?.data
    );

    if (!imagePart?.inlineData?.data) {
      const textPart = parts.find(
        (part: any) =>
          part.text
      );

      console.error(
        "GEMINI IMAGE RESPONSE:",
        textPart?.text
      );

      throw new Error(
        "Gemini did not return a generated image"
      );
    }

    const generatedImage =
      `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;

    return NextResponse.json({
      success: true,
      imageUrl: generatedImage,
    });

  } catch (error) {
    console.error(
      "GEMINI IMAGE ERROR:",
      error
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate product image",
      },
      {
        status: 500,
      }
    );
  }
}