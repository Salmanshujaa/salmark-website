"use client";

import { useState } from "react";


interface Specification {

  name:string;

  value:string;

}



export default function ProductSpecificationsEditor({

  attributes,

}:{

  attributes:Specification[];

}) {



  const [specifications,setSpecifications] =
    useState<Specification[]>(
      attributes || []
    );







  function addSpecification(){


    setSpecifications([

      ...specifications,

      {
        name:"",
        value:""
      }

    ]);

  }







  function removeSpecification(index:number){


    setSpecifications(

      specifications.filter(
        (_,i)=>i !== index
      )

    );

  }







  function updateSpecification(

    index:number,

    field:"name" | "value",

    value:string

  ){



    const copy =
      [...specifications];



    copy[index] = {

      ...copy[index],

      [field]:value

    };



    setSpecifications(copy);


  }







  return (

    <div>


      <input

        type="hidden"

        name="attributes"

        value={
          JSON.stringify(
            specifications
          )
        }

      />





      <label className="block mb-3 font-semibold">

        Specifications

      </label>





      <div className="space-y-3">


        {
          specifications.map(
            (item,index)=>(


              <div

                key={index}

                className="flex gap-3"

              >



                <input

                  placeholder="Property (Material)"

                  value={item.name}

                  onChange={(e)=>
                    updateSpecification(

                      index,

                      "name",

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

                  placeholder="Value (Stainless Steel)"

                  value={item.value}

                  onChange={(e)=>
                    updateSpecification(

                      index,

                      "value",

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
                    removeSpecification(index)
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

        onClick={addSpecification}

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