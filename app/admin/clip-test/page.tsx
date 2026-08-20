"use client";

import { useState } from "react";


export default function ClipTestPage() {

  const [loading, setLoading] =
    useState(false);

  const [result, setResult] =
    useState<any>(null);

  const [error, setError] =
    useState("");


  async function testClip() {

    setLoading(true);

    setError("");

    setResult(null);


    try {

      const response =
        await fetch(
          "/api/admin/clip-test",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({
                imageUrl:
                  "https://bbrvbmmytyapkmjrkzlx.supabase.co/storage/v1/object/public/product-images/SDBG001.png",
              }),
          }
        );


      const data =
        await response.json();


      console.log(
        "CLIP RESPONSE:",
        data
      );


      if (!response.ok) {

        throw new Error(
          data.error ||
            "CLIP test failed"
        );
      }


      setResult(data);


    } catch (error) {

      console.error(
        "CLIP TEST ERROR:",
        error
      );


      setError(
        error instanceof Error
          ? error.message
          : "CLIP test failed"
      );


    } finally {

      setLoading(false);
    }
  }


  return (

    <main
      className="
        min-h-screen
        bg-gray-50
        p-8
      "
    >

      <div
        className="
          max-w-3xl
          mx-auto
          bg-white
          rounded-2xl
          border
          shadow-sm
          p-8
        "
      >

        <h1
          className="
            text-3xl
            font-bold
            mb-3
          "
        >
          CLIP Test
        </h1>


        <p
          className="
            text-gray-500
            mb-6
          "
        >
          Test local image embeddings
          using CLIP.
        </p>


        <img
          src="https://bbrvbmmytyapkmjrkzlx.supabase.co/storage/v1/object/public/product-images/SDBG001.png"
          alt="SDBG001"
          className="
            w-64
            h-64
            object-contain
            border
            rounded-xl
            mx-auto
            mb-6
          "
        />


        <button
          onClick={testClip}
          disabled={loading}
          className="
            w-full
            bg-black
            text-white
            rounded-xl
            py-4
            font-semibold
            disabled:opacity-50
          "
        >

          {loading
            ? "Loading CLIP / Generating embedding..."
            : "Generate CLIP Embedding"}

        </button>


        {error && (

          <div
            className="
              mt-6
              p-4
              rounded-xl
              bg-red-50
              text-red-700
              border
              border-red-200
            "
          >

            {error}

          </div>

        )}


        {result && (

          <div
            className="
              mt-6
              bg-gray-50
              rounded-xl
              p-5
            "
          >

            <h2
              className="
                font-bold
                text-xl
                mb-4
              "
            >
              CLIP Result
            </h2>


            <p>
              Dimensions:
              {" "}
              <strong>
                {result.dimensions}
              </strong>
            </p>


            <p
              className="
                mt-3
                text-sm
                text-gray-500
              "
            >
              First 10 values:
            </p>


            <pre
              className="
                mt-2
                bg-white
                border
                rounded-lg
                p-4
                overflow-auto
                text-xs
              "
            >
              {JSON.stringify(
                result.firstValues,
                null,
                2
              )}
            </pre>

          </div>

        )}

      </div>

    </main>
  );
}