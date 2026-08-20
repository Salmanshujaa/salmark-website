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
      name,
      category,
      specifications,
      model_number,
    } = body;

    if (!name) {
      return NextResponse.json(
        {
          error: "Product name is required",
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

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const specificationsText =
      typeof specifications === "string"
        ? specifications
        : JSON.stringify(
            specifications || {},
            null,
            2
          );

    const prompt = `
You are an expert B2B wholesale jewelry product copywriter.

Improve the following product title for a professional wholesale jewelry website.

Current Product Name:
${name}

Category:
${category || "Not provided"}

Model Number:
${model_number || "Not provided"}

Specifications:
${specificationsText}

Requirements:

- Write in professional English.
- Make the title clear and attractive for B2B wholesale buyers.
- Keep it concise.
- Clearly describe the product.
- Use relevant information from the provided data.
- Do not invent materials, measurements, certifications, or features.
- Do not include the model number unless it naturally belongs in the title.
- Do not use emojis.
- Do not use quotation marks.
- Do not add explanations.
- Return ONLY the improved product title.
`;

    const response =
      await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

    const title =
      response.text?.trim();

    if (!title) {
      return NextResponse.json(
        {
          error:
            "Gemini returned an empty title",
        },
        {
          status: 500,
        }
      );
    }

    return NextResponse.json({
      success: true,
      title,
    });

  } catch (error) {
    console.error(
      "GEMINI TITLE ERROR:",
      error
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to improve product title",
      },
      {
        status: 500,
      }
    );
  }
}