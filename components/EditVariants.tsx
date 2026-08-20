"use client";

import { useState } from "react";


interface Variant {

  id?: number;

  model_number: string;

  color: string;

  image_url?: string;

}



export default function EditVariants({

  variants,

}:{

  variants: Variant[];

}){


  const [items,setItems] =
    useState<Variant[]>(

      variants.length > 0

      ?

      variants.map(item=>({

        id:item.id,

        model_number:
          item.model_number || "",

        color:
          item.color || "",

        image_url:
          item.image_url || ""

      }))


      :

      [

        {

          model_number:"",

          color:"",

          image_url:""

        }

      ]

    );







  function addVariant(){

    setItems([

      ...items,

      {

        model_number:"",

        color:"",

        image_url:""

      }

    ]);

  }








  function removeVariant(index:number){

    setItems(

      items.filter(
        (_,i)=>i !== index
      )

    );

  }








  function updateVariant(

    index:number,

    field:
      "model_number" |
      "color",

    value:string

  ){


    const copy =
      [...items];


    copy[index] = {

      ...copy[index],

      [field]:value

    };


    setItems(copy);


  }









  return (

    <div>


      <label className="block mb-3 font-semibold">

        Colors & Related Models

      </label>





      <input

        type="hidden"

        name="variants"

        value={
          JSON.stringify(items)
        }

      />








      <div className="space-y-3">


        {
          items.map(

            (item,index)=>(


              <div

                key={index}

                className="
                flex
                gap-3
                "

              >



                <input

                  type="text"

                  placeholder="Model Number"

                  value={
                    item.model_number
                  }

                  onChange={(e)=>
                    updateVariant(
                      index,
                      "model_number",
                      e.target.value
                    )
                  }

                  className="
                  flex-1
                  border
                  p-3
                  rounded
                  "

                />







                <input

                  type="text"

                  placeholder="Color (Gold)"

                  value={
                    item.color
                  }

                  onChange={(e)=>
                    updateVariant(
                      index,
                      "color",
                      e.target.value
                    )
                  }

                  className="
                  flex-1
                  border
                  p-3
                  rounded
                  "

                />








                <button

                  type="button"

                  onClick={()=>
                    removeVariant(index)
                  }

                  className="
                  bg-red-500
                  text-white
                  px-3
                  rounded
                  "

                >

                  X

                </button>



              </div>


            )

          )
        }


      </div>









      <button

        type="button"

        onClick={addVariant}

        className="
        mt-4
        bg-gray-200
        px-4
        py-2
        rounded
        "

      >

        + Add Color

      </button>





    </div>

  );


}