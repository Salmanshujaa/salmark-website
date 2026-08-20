"use client";

import { useState } from "react";

interface SearchResult {
  id: number;
  model_number: string;
  name: string;
  category: string;
  price: number;
  image_url: string;
  min_order: number;
  similarity: number;
}

export default function ImageSearchTestPage() {
  const [file, setFile] =
    useState<File | null>(null);

  const [preview, setPreview] =
    useState<string>("");

  const [results, setResults] =
    useState<SearchResult[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  // ============================================
  // Select image
  // ============================================

  function handleFileChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const selectedFile =
      e.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    if (
      !selectedFile.type.startsWith(
        "image/"
      )
    ) {
      setError(
        "Please select an image file"
      );

      return;
    }

    setFile(selectedFile);

    setPreview(
      URL.createObjectURL(
        selectedFile
      )
    );

    setResults([]);

    setError("");
  }

  // ============================================
  // Search
  // ============================================

  async function searchByImage() {
    if (!file) {
      setError(
        "Please select an image first"
      );

      return;
    }

    setLoading(true);

    setError("");

    setResults([]);

    try {
      const formData =
        new FormData();

      formData.append(
        "image",
        file
      );

      const response =
        await fetch(
          "/api/search/image",
          {
            method: "POST",
            body: formData,
          }
        );

      const result =
        await response.json();

      console.log(
        "IMAGE SEARCH RESPONSE:",
        result
      );

      if (!response.ok) {
        throw new Error(
          result.error ||
            "Image search failed"
        );
      }

      setResults(
        result.results || []
      );

    } catch (error) {

      console.error(
        "IMAGE SEARCH ERROR:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Image search failed"
      );

    } finally {

      setLoading(false);
    }
  }

  // ============================================
  // UI
  // ============================================

  return (
    <main
      className="
        min-h-screen
        bg-gray-50
        p-6
      "
    >

      <div
        className="
          max-w-6xl
          mx-auto
        "
      >

        {/* Header */}

        <div
          className="
            bg-white
            rounded-2xl
            shadow-sm
            border
            p-6
            mb-6
          "
        >

          <h1
            className="
              text-3xl
              font-bold
              mb-2
            "
          >
            Image Search Test
          </h1>

          <p
            className="
              text-gray-500
            "
          >
            Upload an image and find
            similar products in SALMARK.
          </p>

        </div>


        {/* Upload */}

        <div
          className="
            bg-white
            rounded-2xl
            shadow-sm
            border
            p-6
            mb-6
          "
        >

          <label
            className="
              block
              text-lg
              font-semibold
              mb-3
            "
          >
            Select Product Image
          </label>


          <input
            type="file"
            accept="image/*"
            onChange={
              handleFileChange
            }
            className="
              block
              w-full
              border
              rounded-xl
              p-3
              cursor-pointer
            "
          />


          {preview && (

            <div
              className="
                mt-6
                flex
                justify-center
              "
            >

              <img
                src={preview}
                alt="Selected image"
                className="
                  max-h-80
                  max-w-full
                  rounded-xl
                  border
                  object-contain
                  shadow-sm
                "
              />

            </div>

          )}


          <button
            onClick={
              searchByImage
            }
            disabled={
              !file || loading
            }
            className="
              mt-6
              w-full
              rounded-xl
              bg-black
              text-white
              py-4
              font-semibold
              disabled:opacity-40
              disabled:cursor-not-allowed
              hover:bg-gray-800
              transition
            "
          >

            {loading
              ? "Searching..."
              : "🔍 Search Similar Products"}

          </button>


          {error && (

            <div
              className="
                mt-4
                rounded-xl
                bg-red-50
                border
                border-red-200
                text-red-700
                p-4
              "
            >
              {error}
            </div>

          )}

        </div>


        {/* Results */}

        {results.length > 0 && (

          <div>

            <div
              className="
                flex
                items-center
                justify-between
                mb-4
              "
            >

              <h2
                className="
                  text-2xl
                  font-bold
                "
              >
                Search Results
              </h2>

              <span
                className="
                  text-gray-500
                "
              >
                {results.length}
                {" "}
                products
              </span>

            </div>


            <div
              className="
                grid
                grid-cols-1
                sm:grid-cols-2
                lg:grid-cols-4
                gap-5
              "
            >

              {results.map(
                (product) => (

                  <div
                    key={
                      product.id
                    }
                    className="
                      bg-white
                      rounded-2xl
                      border
                      shadow-sm
                      overflow-hidden
                    "
                  >

                    {/* Image */}

                    <div
                      className="
                        aspect-square
                        bg-gray-100
                        flex
                        items-center
                        justify-center
                      "
                    >

                      <img
                        src={
                          product.image_url
                        }
                        alt={
                          product.name
                        }
                        className="
                          w-full
                          h-full
                          object-contain
                        "
                      />

                    </div>


                    {/* Info */}

                    <div
                      className="
                        p-4
                      "
                    >

                      <div
                        className="
                          flex
                          items-center
                          justify-between
                          gap-2
                          mb-2
                        "
                      >

                        <span
                          className="
                            font-bold
                          "
                        >
                          {
                            product.model_number
                          }
                        </span>


                        <span
                          className="
                            text-sm
                            font-semibold
                            bg-gray-100
                            rounded-full
                            px-3
                            py-1
                          "
                        >
                          {(
                            product.similarity *
                            100
                          ).toFixed(1)}
                          %
                        </span>

                      </div>


                      <h3
                        className="
                          font-medium
                          mb-2
                          line-clamp-2
                        "
                      >
                        {
                          product.name
                        }
                      </h3>


                      <p
                        className="
                          text-sm
                          text-gray-500
                          mb-3
                        "
                      >
                        {
                          product.category
                        }
                      </p>


                      <div
                        className="
                          flex
                          justify-between
                          items-center
                          text-sm
                        "
                      >

                        <span>
                          Price:
                          {" "}
                          {product.price}
                        </span>

                        <span>
                          MOQ:
                          {" "}
                          {
                            product.min_order
                          }
                        </span>

                      </div>

                    </div>

                  </div>

                )
              )}

            </div>

          </div>

        )}


        {/* No results */}

        {!loading &&
          !error &&
          file &&
          results.length === 0 && (

            <div
              className="
                bg-white
                border
                rounded-2xl
                p-10
                text-center
                text-gray-500
              "
            >
              No similar products found.
            </div>

          )}

      </div>

    </main>
  );
}