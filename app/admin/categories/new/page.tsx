"use client";

import { useState } from "react";
import {
  uploadCategoryImage,
  createCategory,
} from "../../../../services/category.service";


export default function NewCategoryPage() {

  const [name, setName] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);


  async function handleSubmit() {

    if (!name || !image) {
      alert("Please enter category name and image");
      return;
    }


    try {

      setLoading(true);


      // Upload image
      const imageUrl =
        await uploadCategoryImage(image);


      // Save category
      await createCategory(
        name,
        imageUrl
      );


      alert("Category created successfully");


      window.location.href =
        "/admin/categories";


    } catch (error) {

      console.log(error);

      alert("Something went wrong");

    } finally {

      setLoading(false);

    }

  }



  return (

    <div className="p-8 max-w-xl">

      <h1 className="text-2xl font-bold mb-6">
        Add New Category
      </h1>


      <div className="space-y-5">


        <div>

          <label className="block mb-2">
            Category Name
          </label>

          <input

            className="
            border
            rounded
            p-3
            w-full
            "

            placeholder="Example: Bracelets"

            value={name}

            onChange={
              e => setName(e.target.value)
            }

          />

        </div>



        <div>

          <label className="block mb-2">
            Category Image
          </label>


          <input

            type="file"

            accept="image/*"

            onChange={
              e =>
                setImage(
                  e.target.files?.[0] || null
                )
            }

          />


        </div>



        <button

          onClick={handleSubmit}

          disabled={loading}

          className="
          bg-black
          text-white
          px-6
          py-3
          rounded
          "

        >

          {
            loading
            ?
            "Saving..."
            :
            "Save Category"
          }

        </button>


      </div>


    </div>

  );

}