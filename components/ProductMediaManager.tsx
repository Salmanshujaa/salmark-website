"use client";

import { useState } from "react";

import {
  deleteProductMedia,
  uploadProductImages,
  setCoverImage,
} from "../app/admin/edit/[id]/actions";


interface Props {
  productId: number;
  media?: any[];
}


export default function ProductMediaManager({
  productId,
  media = [],
}: Props) {


  const [images, setImages] =
    useState<any[]>(media);


  const [loading, setLoading] =
    useState(false);



  async function handleDelete(id:number) {


    const confirmDelete =
      confirm(
        "Delete this image?"
      );


    if(!confirmDelete)
      return;



    try {

      setLoading(true);


      await deleteProductMedia(id);



      setImages(
        previous =>
          previous.filter(
            img =>
              img.id !== id
          )
      );


    } catch(error:any) {


      alert(error.message);


    } finally {


      setLoading(false);


    }

  }







  async function handleUpload(
    e:React.ChangeEvent<HTMLInputElement>
  ){


    const files =
      e.target.files;


    if(!files || files.length === 0)
      return;



    if(images.length + files.length > 10){

      alert(
        "Maximum 10 images allowed"
      );

      return;

    }



    try {


      setLoading(true);



      const formData =
        new FormData();



      formData.append(
        "product_id",
        productId.toString()
      );



      Array.from(files).forEach(
        file => {

          formData.append(
            "images",
            file
          );

        }
      );




      const uploaded =
        await uploadProductImages(
          formData
        );



      setImages(
        previous => [
          ...previous,
          ...uploaded
        ]
      );



    } catch(error:any){


      alert(
        error.message
      );


    } finally {


      setLoading(false);


      e.target.value = "";


    }


  }









  async function makeCover(
    id:number
  ){


    try {


      await setCoverImage(
        id,
        productId
      );



      alert(
        "Cover image updated"
      );



      window.location.reload();



    } catch(error:any){


      alert(
        error.message
      );


    }


  }









  return (

    <div className="mt-8">


      <h2
        className="
          text-xl
          font-bold
          mb-4
        "
      >
        Product Images
      </h2>





      <div
        className="
          grid
          grid-cols-2
          md:grid-cols-5
          gap-4
        "
      >



        {
          images.map(
            (image:any)=>(


              <div

                key={image.id}

                className="
                  border
                  rounded-xl
                  p-2
                  relative
                  bg-white
                "

              >



                <img

                  src={image.url}

                  alt="product"

                  className="
                    w-full
                    h-32
                    object-cover
                    rounded-lg
                  "

                />





                {
                  image.is_cover && (

                    <span

                      className="
                        absolute
                        top-2
                        left-2
                        bg-black
                        text-white
                        text-xs
                        px-2
                        py-1
                        rounded
                      "

                    >

                      Cover

                    </span>

                  )
                }






                <div
                  className="
                    flex
                    gap-2
                    mt-2
                  "
                >



                  {
                    !image.is_cover && (

                      <button

                        type="button"

                        onClick={() =>
                          makeCover(
                            image.id
                          )
                        }

                        className="
                          bg-blue-600
                          text-white
                          px-2
                          py-1
                          rounded
                          text-xs
                        "

                      >

                        Make Cover

                      </button>

                    )
                  }





                  {
                    !image.is_cover && (

                      <button

                        type="button"

                        onClick={() =>
                          handleDelete(
                            image.id
                          )
                        }

                        className="
                          bg-red-600
                          text-white
                          px-2
                          py-1
                          rounded
                          text-xs
                        "

                      >

                        Delete

                      </button>

                    )
                  }



                </div>



              </div>


            )
          )
        }







        <label

          className="
            border-2
            border-dashed
            rounded-xl
            h-40
            flex
            items-center
            justify-center
            cursor-pointer
            text-4xl
            text-gray-400
          "

        >

          +


          <input

            type="file"

            multiple

            accept="image/*"

            className="hidden"

            onChange={handleUpload}

          />


        </label>





      </div>







      {
        loading && (

          <p
            className="
              mt-4
              text-gray-500
            "
          >

            Processing...

          </p>

        )
      }



    </div>

  );

}