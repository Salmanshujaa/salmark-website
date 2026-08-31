import { NextResponse } from "next/server";
import { supabase } from "../../../../lib/supabase";


export async function PATCH(
  request: Request
) {

  try {


    const {
      id,
      status
    } = await request.json();



    const {
      error
    } = await supabase
      .from("products")
      .update({
        status
      })
      .eq(
        "id",
        id
      );



    if(error){

      throw error;

    }



    return NextResponse.json({
      success:true
    });



  } catch(error:any){


    console.error(
      "TOGGLE STATUS ERROR:",
      error
    );


    return NextResponse.json(
      {
        error:error.message
      },
      {
        status:500
      }
    );


  }

}