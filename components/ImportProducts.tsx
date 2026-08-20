"use client";


import { useState } from "react";



export default function ImportProducts() {


  const [file, setFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState("");






  async function handleImport() {


    if (!file) {

      setMessage(
        "Please select Excel file first"
      );

      return;

    }




    setLoading(true);

    setMessage("");




    try {



      const formData = new FormData();


      formData.append(
        "file",
        file
      );





      const response = await fetch(
        "/api/import-products",
        {
          method: "POST",
          body: formData,
        }
      );





      const result =
        await response.json();





      if (!response.ok) {


        throw new Error(
          result.error ||
          "Import failed"
        );


      }





      setMessage(
        `✅ Successfully imported ${result.count} products`
      );




    } catch(error:any) {



      console.error(error);



      setMessage(
        `❌ ${error.message}`
      );



    } finally {


      setLoading(false);


    }



  }








  return (


    <div className="border rounded-xl p-8">



      <h2 className="text-xl font-bold mb-5">
        Import Products From Excel
      </h2>





      <input

        type="file"

        accept=".xlsx"

        onChange={(e)=>{

          const selected =
            e.target.files?.[0];


          if(selected){

            setFile(selected);

          }

        }}

        className="border p-3 rounded w-full"

      />





      {
        file && (

          <p className="mt-4 text-gray-600">

            Selected:
            {" "}
            {file.name}

          </p>

        )
      }







      <button

        onClick={handleImport}

        disabled={loading}

        className="mt-6 bg-black text-white px-6 py-3 rounded-lg"

      >


        {
          loading
          ? "Importing..."
          : "Import Products"
        }



      </button>







      {
        message && (

          <p className="mt-5 font-bold">

            {message}

          </p>

        )
      }







    </div>


  );

}