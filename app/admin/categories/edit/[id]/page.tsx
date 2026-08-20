"use client";

import { useEffect, useState } from "react";

import {
  getCategoryById,
  updateCategory,
  uploadCategoryImage,
} from "../../../../../services/category.service";


interface Props {
  params: Promise<{
    id: string;
  }>;
}


export default function EditCategoryPage({
  params,
}: Props) {


  const [id, setId] = useState("");

  const [name, setName] = useState("");

  const [imageUrl, setImageUrl] = useState("");

  const [file, setFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);



  useEffect(() => {


    async function load() {


      const { id } = await params;


      setId(id);



      const category =
        await getCategoryById(id);



      setName(category.name);

      setImageUrl(
        category.image_url || ""
      );


    }



    load();


  }, [params]);






  async function save() {


    if (!id) return;


    try {


      setLoading(true);



      let newImage =
        imageUrl;



      if (file) {


        newImage =
          await uploadCategoryImage(file);


      }




      await updateCategory(

        id,

        {
          name,
          image_url: newImage,
        }

      );



      alert(
        "Category updated successfully"
      );



    } catch (error) {


      console.log(error);

      alert(
        "Update failed"
      );


    } finally {


      setLoading(false);


    }


  }





  return (

    <div className="p-8 max-w-xl">


      <h1 className="text-2xl font-bold mb-6">
        Edit Category
      </h1>



      <div className="space-y-5">


        <input

          className="
          border
          p-3
          rounded
          w-full
          "

          value={name}

          onChange={
            e => setName(e.target.value)
          }

        />




        {
          imageUrl &&

          <img

            src={imageUrl}

            alt={name}

            className="
            w-40
            h-40
            object-cover
            rounded
            "

          />

        }




        <input

          type="file"

          accept="image/*"

          onChange={
            e =>
              setFile(
                e.target.files?.[0] || null
              )
          }

        />




        <button

          onClick={save}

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
            "Save Changes"
          }


        </button>


      </div>


    </div>

  );

}