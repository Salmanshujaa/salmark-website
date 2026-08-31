 
import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase";


export async function GET(
  request: Request
) {

  const { searchParams } =
    new URL(request.url);


  const ids =
    searchParams
      .get("ids")
      ?.split(",")
      .map(Number)
      .filter(Boolean);


  if (
    !ids ||
    ids.length === 0
  ) {

    return NextResponse.json({
      products: [],
    });

  }


  const {
    data,
    error,
  } =
    await supabase
      .from("products")
      .select(
        `
        id,
        name,
        name_ar,
        model_number,
        price,
        image_url,
        category,
        category_id,

        categories(
          id,
          name,
          name_ar
        )
        `
      )
      .in(
        "id",
        ids
      );


  if (error) {

    console.error(
      "FAVORITES ERROR:",
      error
    );


    return NextResponse.json(
      {
        error:
          error.message,
      },
      {
        status: 500,
      }
    );

  }


  return NextResponse.json({
    products:
      data || [],
  });

}
 
