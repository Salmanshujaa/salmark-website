import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import ExcelJS from "exceljs";

export const runtime = "nodejs";


export async function POST(req: Request) {

  console.log("========== IMPORT API STARTED ==========");

  try {

    // =====================================================
    // AUTH CHECK
    // =====================================================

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


    console.log(
      "AUTH OK:",
      user.id
    );



    // =====================================================
    // FORM DATA
    // =====================================================


    const formData =
      await req.formData();



    const excelFile =
      formData.get("file") as File | null;



    const imageFiles =
      formData.getAll("images") as File[];



    console.log(
      "Excel received:",
      excelFile?.name || "NONE"
    );


    console.log(
      "Images received:",
      imageFiles.map(
        img => img.name
      )
    );



    if (!excelFile) {

      return NextResponse.json(
        {
          error:
            "Excel file missing",
        },
        {
          status:400,
        }
      );

    }



    // =====================================================
    // READ EXCEL
    // =====================================================


    const workbook =
      new ExcelJS.Workbook();



    const excelBuffer =
      await excelFile.arrayBuffer();



    await workbook.xlsx.load(
      excelBuffer
    );



    const worksheet =
      workbook.worksheets[0];



    if (!worksheet) {

      return NextResponse.json(
        {
          error:
            "Excel worksheet not found",
        },
        {
          status:400,
        }
      );

    }



    const products:any[] = [];


    const duplicateModels:string[] = [];


    const modelTracker =
      new Set<string>();



    worksheet.eachRow(
      (row,rowNumber)=>{


        if(rowNumber === 1){
          return;
        }



        const model =
          String(
            row.getCell(1).value || ""
          )
          .trim();



        if(!model){
          return;
        }



        if(modelTracker.has(model)){

          duplicateModels.push(model);

          return;

        }



        modelTracker.add(model);



        products.push({

          model_number:
            model,


          name:
            String(
              row.getCell(5).value || ""
            ).trim(),


          category:
            String(
              row.getCell(4).value || ""
            ).trim(),


          price:
            Number(
              row.getCell(3).value || 0
            ),


          min_order:
            Number(
              row.getCell(6).value || 12
            ),

        });


      }
    );



    console.log(
      "Excel Products:",
      products.length
    );



    if(products.length === 0){

      return NextResponse.json(
        {
          error:
            "No products found",
        },
        {
          status:400,
        }
      );

    }



    // =====================================================
    // BUILD IMAGE MAP
    // =====================================================

    const images: Record<string, File> = {};


    for (const file of imageFiles) {

      if (!file || !file.name) {
        continue;
      }


      const filename =
        file.name
          .split("\\")
          .pop() || file.name;



      const model =
        filename
          .replace(/\.[^/.]+$/, "")
          .trim();



      if (model) {

        images[model] = file;

      }

    }



    console.log(
      "IMAGE MAP:",
      Object.keys(images)
    );



    // =====================================================
    // LOAD EXISTING PRODUCTS
    // =====================================================


    const models =
      products.map(
        product =>
          product.model_number
      );



    const {
      data: existingProducts,
      error: existingError,

    } = await supabase
      .from("products")
      .select(
        "id, model_number"
      )
      .in(
        "model_number",
        models
      );



    if(existingError){
      throw existingError;
    }



    const existingMap:
      Record<string,string> = {};



    existingProducts?.forEach(
      product => {

        existingMap[
          product.model_number
        ] =
          product.id;

      }
    );



    console.log(
      "Existing Products:",
      Object.keys(existingMap).length
    );



    // =====================================================
    // COUNTERS
    // =====================================================


    let imported = 0;

    let updated = 0;

    let uploadedImages = 0;

    let errors = 0;


    const errorList:any[] = [];



    // =====================================================
    // IMAGE UPLOAD
    // =====================================================


    async function uploadImage(
      modelNumber:string
    ) {


      const file =
        images[modelNumber];



      console.log(
        "SEARCH IMAGE:",
        modelNumber,
        !!file
      );



      if(!file){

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



        const buffer =
          await file.arrayBuffer();



        console.log(
          "Uploading image:",
          path
        );



        const {
          error,

        } =
          await supabase.storage
            .from(
              "product-images"
            )
            .upload(
              path,
              buffer,
              {
                upsert:true,

                contentType:
                  file.type ||
                  "application/octet-stream",
              }
            );



        if(error){

          throw error;

        }



        const { data } =
          supabase.storage
            .from(
              "product-images"
            )
            .getPublicUrl(
              path
            );



        uploadedImages++;


        return data.publicUrl;



      } catch(error:any){


        errors++;


        console.log(
          "IMAGE ERROR:",
          modelNumber,
          error.message
        );


        errorList.push({

          model_number:
            modelNumber,

          error:
            "Image upload failed",

        });



        return null;

      }

    }



    // =====================================================
    // PROCESS PRODUCTS
    // =====================================================


    for(const product of products){

      try {


        const imageUrl =
          await uploadImage(
            product.model_number
          );



        // =====================================================
        // CATEGORY
        // =====================================================


        let categoryId:
          string | null = null;



        const {
          data: existingCategory,

          error:
            categorySearchError,

        } =
          await supabase
            .from("categories")
            .select("id")
            .eq(
              "name",
              product.category
            )
            .maybeSingle();



        if(categorySearchError){

          throw categorySearchError;

        }



        if(existingCategory){

          categoryId =
            existingCategory.id;

        } else {


          const {
            data:newCategory,

            error:
              categoryInsertError,

          } =
            await supabase
              .from("categories")
              .insert({

                name:
                  product.category,

              })
              .select("id")
              .single();



          if(categoryInsertError){

            throw categoryInsertError;

          }



          categoryId =
            newCategory.id;

        }

        // =====================================================
        // FINAL CATEGORY CHECK
        // =====================================================

        if (!categoryId) {

          throw new Error(
            `Category "${product.category}" has no valid ID`
          );

        }



        // =====================================================
        // UPDATE EXISTING PRODUCT
        // =====================================================


        if (
          existingMap[
            product.model_number
          ]
        ) {


          const updateData:any = {

            name:
              product.name,


            category:
              product.category,


            category_id:
              categoryId,


            price:
              product.price,


            min_order:
              product.min_order,

          };



          if(imageUrl){

            updateData.image_url =
              imageUrl;

          }



          const {
            error:updateError,

          } =
            await supabase
              .from("products")
              .update(
                updateData
              )
              .eq(
                "id",
                existingMap[
                  product.model_number
                ]
              );



          if(updateError){

            throw updateError;

          }



          updated++;



          console.log(
            "UPDATED:",
            product.model_number
          );



          continue;

        }




        // =====================================================
        // INSERT NEW PRODUCT
        // =====================================================


        const {
          error:insertError,

        } =
          await supabase
            .from("products")
            .insert({

              model_number:
                product.model_number,


              name:
                product.name,


              category:
                product.category,


              category_id:
                categoryId,


              price:
                product.price,


              min_order:
                product.min_order,


              stock:0,


              status:true,


              image_url:
                imageUrl,

            });



        if(insertError){

          throw insertError;

        }



        imported++;



        console.log(
          "IMPORTED:",
          product.model_number
        );



      } catch(error:any){


        errors++;


        errorList.push({

          model_number:
            product.model_number,


          error:
            error?.message ||
            "Product import failed",

        });



        console.log(

          "PRODUCT ERROR:",
          product.model_number,

          error?.message

        );


      }

    }



    // =====================================================
    // FINAL REPORT
    // =====================================================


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
      "Errors:",
      errors
    );


    console.log(
      "===================================="
    );



    return NextResponse.json({

      success:true,


      total:
        products.length,


      products:
        imported + updated,


      imported,


      updated,


      uploadedImages,


      duplicates:
        duplicateModels.length,


      duplicateModels,


      errors,


      errorList,

    });



  } catch(error:any){


    console.error(
      "IMPORT FATAL ERROR:",
      error
    );



    return NextResponse.json(

      {

        success:false,


        error:
          error?.message ||
          "Import failed",

      },

      {

        status:500,

      }

    );


  }

}