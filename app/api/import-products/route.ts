import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import ExcelJS from "exceljs";

export async function POST(req: Request) {
  console.log("========== IMPORT API STARTED ==========");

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
              cookiesToSet.forEach(({ name, value, options }) => {
                cookieStore.set(name, value, options);
              });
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
    // READ FORM DATA
    // =========================

    const formData = await req.formData();

    const excelFile = formData.get("file") as File | null;

    const imageFiles = formData.getAll("images") as File[];

    if (!excelFile) {
      return NextResponse.json(
        {
          error: "Excel file missing",
        },
        {
          status: 400,
        }
      );
    }

    console.log("Excel:", excelFile.name);
    console.log("Images:", imageFiles.length);

    // =========================
    // READ EXCEL
    // =========================

    const excelBuffer = await excelFile.arrayBuffer();

    const workbook = new ExcelJS.Workbook();

    await workbook.xlsx.load(excelBuffer);

    const worksheet = workbook.worksheets[0];

    if (!worksheet) {
      return NextResponse.json(
        {
          error: "Excel worksheet not found",
        },
        {
          status: 400,
        }
      );
    }

    const products: any[] = [];

    const duplicateModels: string[] = [];

    const modelTracker = new Set<string>();

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;

      const model = String(
        row.getCell(1).value || ""
      ).trim();

      if (!model) return;

      if (modelTracker.has(model)) {
        duplicateModels.push(model);
        return;
      }

      modelTracker.add(model);

      products.push({
        model_number: model,

        name: String(
          row.getCell(5).value || ""
        ).trim(),

        category: String(
          row.getCell(4).value || ""
        ).trim(),

        price: Number(
          row.getCell(3).value || 0
        ),

        min_order: Number(
          row.getCell(6).value || 12
        ),
      });
    });

    console.log(
      "Excel Products:",
      products.length
    );

    console.log(
      "Duplicates:",
      duplicateModels.length
    );

    if (products.length === 0) {
      return NextResponse.json(
        {
          error: "No valid products found in Excel",
        },
        {
          status: 400,
        }
      );
    }

    // =========================
    // BUILD IMAGE MAP
    // =========================

    const images: Record<string, File> = {};

    for (const file of imageFiles) {
      if (!file || !file.name) continue;

      const model = file.name
        .split(".")[0]
        .trim();

      if (model) {
        images[model] = file;
      }
    }

    console.log(
      "Image Map:",
      Object.keys(images).length
    );

    // =========================
    // LOAD EXISTING PRODUCTS
    // =========================

    const models = products.map(
      (product) => product.model_number
    );

    const {
      data: existingProducts,
      error: existingError,
    } = await supabase
      .from("products")
      .select("id, model_number")
      .in("model_number", models);

    if (existingError) {
      throw existingError;
    }

    const existingMap: Record<string, string> = {};

    existingProducts?.forEach((product) => {
      existingMap[product.model_number] =
        product.id;
    });

    console.log(
      "Existing Products:",
      Object.keys(existingMap).length
    );

    // =========================
    // COUNTERS
    // =========================

    let imported = 0;
    let updated = 0;
    let uploadedImages = 0;
    let errors = 0;

    const errorList: any[] = [];

    // =========================
    // IMAGE UPLOAD FUNCTION
    // =========================

    async function uploadImage(
      modelNumber: string
    ) {
      const file = images[modelNumber];

      if (!file) {
        return null;
      }

      try {
        const ext =
          file.name
            .split(".")
            .pop()
            ?.toLowerCase() || "png";

        const path =
          `${modelNumber}.${ext}`;

        const { error } =
          await supabase.storage
            .from("product-images")
            .upload(
              path,
              file,
              {
                upsert: true,
                contentType:
                  file.type ||
                  "application/octet-stream",
              }
            );

        if (error) {
          throw error;
        }

        const { data } =
          supabase.storage
            .from("product-images")
            .getPublicUrl(path);

        uploadedImages++;

        return data.publicUrl;
      } catch (error: any) {
        errors++;

        errorList.push({
          model_number: modelNumber,
          error: "Image upload failed",
        });

        console.log(
          "IMAGE ERROR",
          modelNumber,
          error.message
        );

        return null;
      }
    }

    // =========================
    // PROCESS PRODUCTS
    // =========================

    for (const product of products) {
      try {
        const imageUrl =
          await uploadImage(
            product.model_number
          );

        // =========================
        // UPDATE EXISTING PRODUCT
        // =========================

        if (
          existingMap[
            product.model_number
          ]
        ) {
          const updateData: any = {
            name: product.name,
            category: product.category,
            price: product.price,
            min_order: product.min_order,
          };

          if (imageUrl) {
            updateData.image_url =
              imageUrl;
          }

          const { error } =
            await supabase
              .from("products")
              .update(updateData)
              .eq(
                "id",
                existingMap[
                  product.model_number
                ]
              );

          if (error) {
            throw error;
          }

          updated++;

          continue;
        }

        // =========================
        // CATEGORY CHECK
        // =========================

        let { data: categoryData } =
          await supabase
            .from("categories")
            .select("id")
            .eq(
              "name",
              product.category
            )
            .maybeSingle();

        if (!categoryData) {
          const {
            data: newCategory,
            error,
          } = await supabase
            .from("categories")
            .insert({
              name: product.category,
            })
            .select()
            .single();

          if (error) {
            throw error;
          }

          categoryData = newCategory;
        }

        // =========================
        // INSERT NEW PRODUCT
        // =========================

        const {
          error: insertError,
        } = await supabase
          .from("products")
          .insert({
            model_number:
              product.model_number,

            name:
              product.name,

            category:
              product.category,

            category_id:
              categoryData.id,

            price:
              product.price,

            min_order:
              product.min_order,

            stock: 0,

            status: true,

            image_url:
              imageUrl,
          });

        if (insertError) {
          throw insertError;
        }

        imported++;

        console.log(
          "IMPORTED:",
          product.model_number
        );
      } catch (error: any) {
        errors++;

        errorList.push({
          model_number:
            product.model_number,

          error:
            error.message ||
            "Product import failed",
        });

        console.log(
          "PRODUCT ERROR:",
          product.model_number,
          error.message
        );
      }
    }

    // =========================
    // FINAL REPORT
    // =========================

    console.log(
      "========== IMPORT REPORT =========="
    );

    console.log(
      "Total Excel:",
      products.length
    );

    console.log(
      "New Products:",
      imported
    );

    console.log(
      "Updated Products:",
      updated
    );

    console.log(
      "Images Uploaded:",
      uploadedImages
    );

    console.log(
      "Duplicates:",
      duplicateModels.length
    );

    console.log(
      "Errors:",
      errors
    );

    console.log(
      "===================================="
    );

    return NextResponse.json({
      success: true,

      total: products.length,

      imported,

      updated,

      uploadedImages,

      duplicates:
        duplicateModels.length,

      duplicateModels,

      errors,

      errorList,
    });
  } catch (error: any) {
    console.error(
      "IMPORT FATAL ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,

        error:
          error.message ||
          "Import failed",
      },
      {
        status: 500,
      }
    );
  }
}