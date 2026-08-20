"use client";

import { useRef, useState } from "react";
import { createProduct } from "./actions";
import AIDescriptionButton from "../../../components/AIDescriptionButton";

export default function NewProductForm({
  categories,
}: {
  categories: any[];
}) {


  const [attributes, setAttributes] = useState([
    {
      name: "",
      value: "",
    },
  ]);

const descriptionRef =
useRef<HTMLTextAreaElement>(null);


const [loadingAI, setLoadingAI] =
useState(false);

const [productName, setProductName] =
useState("");

const [categoryName, setCategoryName] =
useState("");



  function addAttribute() {

    setAttributes([
      ...attributes,
      {
        name: "",
        value: "",
      },
    ]);

  }








  function removeAttribute(index:number) {

    setAttributes(
      attributes.filter(
        (_, i) => i !== index
      )
    );

  }









  function updateAttribute(
    index:number,
    field:"name" | "value",
    value:string
  ) {


    const copy =
      [...attributes];


    copy[index] = {
      ...copy[index],
      [field]: value,
    };


    setAttributes(copy);

  }




async function generateDescription() {

  if (!productName || !categoryName) {

    alert("Please enter Product Name and Category first.");

    return;

  }

  setLoadingAI(true);

  try {

    const response =
      await fetch("/api/ai-description", {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({

          name: productName,

          category: categoryName,

        }),

      });

    const data =
      await response.json();

    if (descriptionRef.current) {

      descriptionRef.current.value =
        data.description;

    }

  } catch {

    alert("Failed to generate description.");

  }

  setLoadingAI(false);

}




  const attributesJSON =
    JSON.stringify(
      attributes.filter(
        item =>
          item.name.trim() &&
          item.value.trim()
      )
    );









  return (

    <main className="max-w-3xl mx-auto p-8">


      <h1 className="text-3xl font-bold mb-8">
        Add New Product
      </h1>







      <form
        action={createProduct}
        className="space-y-5"
      >





        <input

          type="hidden"

          name="attributes"

          value={attributesJSON}

        />









        <div>

          <label className="block mb-2 font-semibold">
            Model Number
          </label>


          <input

            name="model_number"

            type="text"

            placeholder="Example: A1001"

            className="w-full border p-3 rounded"

            required

          />

        </div>









        <div>

          <label className="block mb-2 font-semibold">
            Product Name
          </label>


        <input
  name="name"
  type="text"
  value={productName}
  onChange={(e) =>
    setProductName(e.target.value)
  }
  placeholder="Example: Zircon Earrings"
  className="w-full border p-3 rounded"
  required
/>

        </div>









        <div>

          <label className="block mb-2 font-semibold">
            Category
          </label>


          <select
  name="category_id"
  className="w-full border p-3 rounded"
  required
  onChange={(e) =>
    setCategoryName(
      e.target.options[e.target.selectedIndex].text
    )
  }
>


            <option value="">
              Select Category
            </option>



            {
              categories.map(
                (category:any)=>(

                  <option

                    key={category.id}

                    value={category.id}

                  >

                    {category.name}

                  </option>

                )
              )
            }


          </select>


        </div>









     <div>

  <div className="flex justify-between items-center mb-2">

    <label className="font-semibold">
      Product Description
    </label>

    <AIDescriptionButton
      loading={loadingAI}
      onClick={generateDescription}
    />

  </div>

  <textarea
    ref={descriptionRef}
    name="description"
    rows={6}
    placeholder="Describe material, size, color..."
    className="w-full border p-3 rounded"
  />

</div>








        <div>


          <label className="block mb-3 font-semibold">
            Product Specifications
          </label>





          <div className="space-y-3">


            {
              attributes.map(
                (item,index)=>(

                  <div

                    key={index}

                    className="flex gap-3"

                  >



                    <input

                      type="text"

                      placeholder="Property (Material)"

                      value={item.name}

                      onChange={(e)=>
                        updateAttribute(
                          index,
                          "name",
                          e.target.value
                        )
                      }

                      className="flex-1 border p-3 rounded"

                    />







                    <input

                      type="text"

                      placeholder="Value (Stainless Steel)"

                      value={item.value}

                      onChange={(e)=>
                        updateAttribute(
                          index,
                          "value",
                          e.target.value
                        )
                      }

                      className="flex-1 border p-3 rounded"

                    />







                    <button

                      type="button"

                      onClick={()=>
                        removeAttribute(index)
                      }

                      className="bg-red-500 text-white px-3 rounded"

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

            onClick={addAttribute}

            className="mt-4 bg-gray-200 px-4 py-2 rounded"

          >

            + Add Specification

          </button>



        </div>









        <div>

          <label className="block mb-2 font-semibold">
            Wholesale Price (USD)
          </label>


          <input

            name="price"

            type="number"

            step="0.01"

            placeholder="Example: 5.50"

            className="w-full border p-3 rounded"

            required

          />

        </div>









        <div>

          <label className="block mb-2 font-semibold">
            Minimum Order Quantity
          </label>


          <input

            name="min_order"

            type="number"

            placeholder="Example: 12"

            className="w-full border p-3 rounded"

            required

          />

        </div>









        <div>

          <label className="block mb-2 font-semibold">
            Available Stock
          </label>


          <input

            name="stock"

            type="number"

            defaultValue={0}

            className="w-full border p-3 rounded"

            required

          />

        </div>









        <div className="flex items-center gap-3">


          <input

            id="status"

            name="status"

            type="checkbox"

            defaultChecked

            className="w-5 h-5"

          />


          <label htmlFor="status">

            Active Product

          </label>


        </div>









        <div>

          <label className="block mb-2 font-semibold">
            Cover Image
          </label>


          <input

            name="cover_image"

            type="file"

            accept="image/*"

            className="w-full border p-3 rounded"

            required

          />

        </div>









        <div>

          <label className="block mb-2 font-semibold">
            Additional Images
          </label>


          <input

            name="images"

            type="file"

            accept="image/*"

            multiple

            className="w-full border p-3 rounded"

          />


        </div>









        <div>

          <label className="block mb-2 font-semibold">
            Product Video
          </label>


          <input

            name="video"

            type="file"

            accept="video/*"

            className="w-full border p-3 rounded"

          />


        </div>









        <button

          type="submit"

          className="
          bg-black
          text-white
          px-6
          py-3
          rounded
          hover:bg-gray-800
          "

        >

          Save Product

        </button>





      </form>


    </main>

  );

}