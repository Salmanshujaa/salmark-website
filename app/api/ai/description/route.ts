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
          error: "GEMINI_API_KEY is not configured",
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
You are an expert wholesale jewelry product copywriter.

Create a professional product description for a B2B wholesale jewelry website.

PRODUCT INFORMATION:

Model Number:
${model_number || "Not provided"}

Product Name:
${name}

Category:
${category || "Not provided"}

Specifications:
${specificationsText}

REQUIREMENTS:

- Write in professional English.
- Make the description suitable for wholesale buyers.
- Make it attractive and natural.
- Focus on the product's design and commercial appeal.
- Do not invent materials, measurements, certifications, or technical specifications.
- Do not claim features that were not provided.
- Do not mention AI.
- Do not mention that the information is limited.
- Do not include a title.
- Return only the final product description.
- Keep it approximately 60-100 words.
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const description = response.text?.trim();

    if (!description) {
      return NextResponse.json(
        {
          error: "Gemini returned an empty response",
        },
        {
          status: 500,
        }
      );
    }

    return NextResponse.json({
      success: true,
      description,
    });

  } catch (error) {
    console.error(
      "GEMINI DESCRIPTION ERROR:",
      error
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate product description",
      },
      {
        status: 500,
      }
    );
  }
}