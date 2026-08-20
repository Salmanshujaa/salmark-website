"use client";

import { useState } from "react";


interface Attribute {

  id?: number;

  attribute_name: string;

  attribute_value: string;

}




export default function EditSpecifications({

  attributes,

}:{

  attributes: Attribute[];

}){



  const [items,setItems] =
    useState<Attribute[]>(

      attributes && attributes.length > 0

      ?

      attributes.map((item)=>({

        attribute_name:
          item.attribute_name,

        attribute_value:
          item.attribute_value

      }))


      :

      [

        {

          attribute_name:"",

          attribute_value:""

        }

      ]

    );







  function addItem(){


    setItems([

      ...items,

      {

        attribute_name:"",

        attribute_value:""

      }

    ]);


  }








  function removeItem(
    index:number
  ){


    setItems(

      items.filter(
        (_,i)=>i !== index
      )

    );


  }









  function updateItem(

    index:number,

    field:
      "attribute_name" |
      "attribute_value",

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


      <label
        className="
        block
        mb-3
        font-semibold
        "
      >

        Product Specifications

      </label>






      {/* Send data to server action */}

      <input

        type="hidden"

        name="attributes"

        value={
          JSON.stringify(
            items.filter(
              (item)=>
                item.attribute_name.trim() &&
                item.attribute_value.trim()
            )
          )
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

                  value={
                    item.attribute_name
                  }

                  onChange={(e)=>
                    updateItem(
                      index,
                      "attribute_name",
                      e.target.value
                    )
                  }

                  placeholder="Property (Material)"

                  className="
                  flex-1
                  border
                  p-3
                  rounded
                  "

                />







                <input

                  type="text"

                  value={
                    item.attribute_value
                  }

                  onChange={(e)=>
                    updateItem(
                      index,
                      "attribute_value",
                      e.target.value
                    )
                  }

                  placeholder="Value (Stainless Steel)"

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
                    removeItem(index)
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

        onClick={addItem}

        className="
        mt-4
        bg-gray-200
        px-4
        py-2
        rounded
        "

      >

        + Add Specification

      </button>





    </div>


  );


}