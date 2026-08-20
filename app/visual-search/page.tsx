"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";


// ============================================
// Types
// ============================================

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


// ============================================
// Page
// ============================================

export default function VisualSearchPage() {

  const [file, setFile] =
    useState<File | null>(null);

  const [preview, setPreview] =
    useState("");

  const [results, setResults] =
    useState<SearchResult[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [dragActive, setDragActive] =
    useState(false);


  // ============================================
  // Cleanup preview URL
  // ============================================

  useEffect(() => {

    return () => {

      if (preview) {
        URL.revokeObjectURL(
          preview
        );
      }

    };

  }, [preview]);


  // ============================================
  // Select image
  // ============================================

  function selectImage(
    selectedFile: File
  ) {

    setError("");


    if (
      !selectedFile.type.startsWith(
        "image/"
      )
    ) {

      setError(
        "Please select a valid image."
      );

      return;
    }


    const maxSize =
      10 * 1024 * 1024;


    if (
      selectedFile.size >
      maxSize
    ) {

      setError(
        "Image must be smaller than 10MB."
      );

      return;
    }


    if (preview) {

      URL.revokeObjectURL(
        preview
      );

    }


    const objectUrl =
      URL.createObjectURL(
        selectedFile
      );


    setFile(
      selectedFile
    );

    setPreview(
      objectUrl
    );

    setResults([]);

    setError("");

  }


  // ============================================
  // File input
  // ============================================

  function handleFile(
    e: React.ChangeEvent<HTMLInputElement>
  ) {

    const selected =
      e.target.files?.[0];


    if (!selected) {
      return;
    }


    selectImage(
      selected
    );

  }


  // ============================================
  // Drag & Drop
  // ============================================

  function handleDragOver(
    e: React.DragEvent<HTMLDivElement>
  ) {

    e.preventDefault();

    setDragActive(true);

  }


  function handleDragLeave(
    e: React.DragEvent<HTMLDivElement>
  ) {

    e.preventDefault();

    setDragActive(false);

  }


  function handleDrop(
    e: React.DragEvent<HTMLDivElement>
  ) {

    e.preventDefault();

    setDragActive(false);


    const droppedFile =
      e.dataTransfer.files?.[0];


    if (!droppedFile) {
      return;
    }


    selectImage(
      droppedFile
    );

  }


  // ============================================
  // Search image
  // ============================================

  async function searchImage() {

    if (!file) {

      setError(
        "Please select an image first."
      );

      return;
    }


    try {

      setLoading(true);

      setError("");

      setResults([]);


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


      const text =
        await response.text();


      let data: any;


      try {

        data =
          JSON.parse(
            text
          );

      } catch {

        throw new Error(
          "Server returned an invalid response."
        );

      }


      if (!response.ok) {

        throw new Error(
          data.error ||
          "Image search failed."
        );

      }


      const searchResults =
        Array.isArray(
          data.results
        )
          ? data.results
          : [];


      setResults(
        searchResults
      );


    } catch (error) {

      console.error(
        "VISUAL SEARCH ERROR:",
        error
      );


      setError(
        error instanceof Error
          ? error.message
          : "Image search failed."
      );


    } finally {

      setLoading(false);

    }

  }


  // ============================================
  // Reset
  // ============================================

  function resetSearch() {

    if (preview) {

      URL.revokeObjectURL(
        preview
      );

    }


    setFile(null);

    setPreview("");

    setResults([]);

    setError("");

    setDragActive(false);

  }


  // ============================================
  // Render
  // ============================================

  return (

    <main
      className="
        min-h-screen
        bg-gray-50
        px-4
        py-10
        md:px-6
        lg:py-14
      "
    >

      <div
        className="
          mx-auto
          max-w-7xl
        "
      >

        {/* ====================================== */}
        {/* Header */}
        {/* ====================================== */}

        <div
          className="
            mb-10
            text-center
          "
        >

          <div
            className="
              mb-3
              text-sm
              font-semibold
              uppercase
              tracking-wider
              text-gray-500
            "
          >
            SALMARK Visual Search
          </div>


          <h1
            className="
              text-3xl
              font-bold
              tracking-tight
              text-gray-900
              md:text-4xl
            "
          >
            Search by Image
          </h1>


          <p
            className="
              mx-auto
              mt-3
              max-w-2xl
              text-gray-500
            "
          >
            Upload a jewelry image and
            discover visually similar
            products from SALMARK.
          </p>

        </div>


        {/* ====================================== */}
        {/* Search Area */}
        {/* ====================================== */}

        <section
          className="
            mx-auto
            max-w-3xl
          "
        >

          <div
            className="
              rounded-3xl
              border
              bg-white
              p-5
              shadow-sm
              md:p-7
            "
          >

            {/* ================================== */}
            {/* Upload */}
            {/* ================================== */}

            {!preview && (

              <label
                onDragOver={
                  handleDragOver
                }
                onDragLeave={
                  handleDragLeave
                }
                onDrop={
                  handleDrop
                }
                className={`
                  flex
                  min-h-[320px]
                  cursor-pointer
                  flex-col
                  items-center
                  justify-center
                  rounded-2xl
                  border-2
                  border-dashed
                  px-6
                  py-12
                  text-center
                  transition
                  ${
                    dragActive
                      ? "border-black bg-gray-50"
                      : "border-gray-300 hover:border-gray-400 hover:bg-gray-50"
                  }
                `}
              >

                <div
                  className="
                    mb-5
                    flex
                    h-20
                    w-20
                    items-center
                    justify-center
                    rounded-full
                    bg-gray-100
                    text-4xl
                  "
                >
                  📷
                </div>


                <h2
                  className="
                    text-xl
                    font-semibold
                    text-gray-900
                  "
                >
                  Upload an image
                </h2>


                <p
                  className="
                    mt-2
                    text-sm
                    text-gray-500
                  "
                >
                  Drag & drop your image here
                  or click to browse
                </p>


                <p
                  className="
                    mt-3
                    text-xs
                    text-gray-400
                  "
                >
                  JPG, PNG or WEBP ·
                  Maximum 10MB
                </p>


                <input
                  type="file"
                  accept="image/*"
                  onChange={
                    handleFile
                  }
                  className="hidden"
                />

              </label>

            )}


            {/* ================================== */}
            {/* Preview */}
            {/* ================================== */}

            {preview && (

              <div>

                <div
                  className="
                    overflow-hidden
                    rounded-2xl
                    bg-gray-100
                  "
                >

                  <img
                    src={preview}
                    alt="Selected search image"
                    className="
                      mx-auto
                      max-h-[500px]
                      w-full
                      object-contain
                    "
                  />

                </div>


                {/* Image actions */}

                <div
                  className="
                    mt-5
                    flex
                    flex-col
                    gap-3
                    sm:flex-row
                  "
                >

                  <button
                    type="button"
                    onClick={
                      searchImage
                    }
                    disabled={loading}
                    className="
                      flex-1
                      rounded-xl
                      bg-black
                      px-6
                      py-3.5
                      font-semibold
                      text-white
                      transition
                      hover:bg-gray-800
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    "
                  >

                    {loading ? (

                      <span
                        className="
                          flex
                          items-center
                          justify-center
                          gap-2
                        "
                      >

                        <span
                          className="
                            h-4
                            w-4
                            animate-spin
                            rounded-full
                            border-2
                            border-white
                            border-t-transparent
                          "
                        />

                        Searching...

                      </span>

                    ) : (

                      "🔎 Find Similar Products"

                    )}

                  </button>


                  <button
                    type="button"
                    onClick={
                      resetSearch
                    }
                    disabled={
                      loading
                    }
                    className="
                      rounded-xl
                      border
                      px-6
                      py-3.5
                      font-semibold
                      text-gray-800
                      transition
                      hover:bg-gray-50
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    "
                  >
                    Change Image
                  </button>

                </div>

              </div>

            )}


            {/* ================================== */}
            {/* Error */}
            {/* ================================== */}

            {error && (

              <div
                className="
                  mt-5
                  rounded-xl
                  border
                  border-red-200
                  bg-red-50
                  p-4
                  text-sm
                  text-red-700
                "
              >
                {error}
              </div>

            )}

          </div>

        </section>


        {/* ====================================== */}
        {/* Results */}
        {/* ====================================== */}

        {results.length > 0 && (

          <section
            className="
              mt-14
            "
          >

            <div
              className="
                mb-6
                flex
                flex-col
                gap-2
                sm:flex-row
                sm:items-end
                sm:justify-between
              "
            >

              <div>

                <div
                  className="
                    text-sm
                    font-semibold
                    uppercase
                    tracking-wider
                    text-gray-400
                  "
                >
                  Visual Matches
                </div>


                <h2
                  className="
                    mt-1
                    text-2xl
                    font-bold
                    text-gray-900
                  "
                >
                  Similar Products
                </h2>

              </div>


              <div
                className="
                  text-sm
                  text-gray-500
                "
              >
                {results.length} products found
              </div>

            </div>


            <div
              className="
                grid
                grid-cols-1
                gap-5
                sm:grid-cols-2
                lg:grid-cols-3
                xl:grid-cols-4
              "
            >

              {results.map(
                (
                  product
                ) => {

                  const similarity =
                    Math.max(
                      0,
                      Math.min(
                        1,
                        Number(
                          product.similarity
                        )
                      )
                    );


                  const percentage =
                    (
                      similarity * 100
                    ).toFixed(1);


                  return (

                    <Link
                      key={
                        product.id
                      }
                      href={`/products/${product.id}`}
                      className="
                        group
                        overflow-hidden
                        rounded-2xl
                        border
                        bg-white
                        shadow-sm
                        transition
                        duration-200
                        hover:-translate-y-1
                        hover:shadow-lg
                      "
                    >

                      {/* Product image */}

                      <div
                        className="
                          relative
                          aspect-square
                          overflow-hidden
                          bg-gray-100
                        "
                      >

                        <img
                          src={
                            product.image_url
                          }
                          alt={
                            product.name ||
                            product.model_number ||
                            `Product ${product.id}`
                          }
                          className="
                            h-full
                            w-full
                            object-contain
                            transition
                            duration-300
                            group-hover:scale-105
                          "
                        />


                        {/* Similarity */}

                        <div
                          className="
                            absolute
                            right-3
                            top-3
                            rounded-full
                            bg-white/95
                            px-3
                            py-1.5
                            text-xs
                            font-bold
                            shadow-sm
                            backdrop-blur
                          "
                        >
                          {percentage}%
                        </div>

                      </div>


                      {/* Product information */}

                      <div
                        className="
                          p-4
                        "
                      >

                        {/* Model */}

                        <div
                          className="
                            text-sm
                            font-semibold
                            text-gray-900
                          "
                        >
                          {product.model_number}
                        </div>


                        {/* Name */}

                        <h3
                          className="
                            mt-1
                            line-clamp-2
                            text-base
                            font-semibold
                            text-gray-900
                          "
                        >
                          {product.name}
                        </h3>


                        {/* Category */}

                        <div
                          className="
                            mt-2
                            text-sm
                            text-gray-500
                          "
                        >
                          {product.category}
                        </div>


                        {/* Price + MOQ */}

                        <div
                          className="
                            mt-4
                            flex
                            items-center
                            justify-between
                            gap-3
                          "
                        >

                          <span
                            className="
                              text-lg
                              font-bold
                              text-gray-900
                            "
                          >
                            ${product.price}
                          </span>


                          <span
                            className="
                              rounded-full
                              bg-gray-100
                              px-3
                              py-1
                              text-xs
                              font-medium
                              text-gray-600
                            "
                          >
                            MOQ: {product.min_order}
                          </span>

                        </div>


                        {/* Similarity bar */}

                        <div
                          className="
                            mt-4
                            h-1.5
                            overflow-hidden
                            rounded-full
                            bg-gray-100
                          "
                        >

                          <div
                            className="
                              h-full
                              rounded-full
                              bg-black
                            "
                            style={{
                              width:
                                `${percentage}%`,
                            }}
                          />

                        </div>


                        {/* Open product */}

                        <div
                          className="
                            mt-3
                            text-xs
                            font-medium
                            text-gray-400
                          "
                        >
                          View product →
                        </div>

                      </div>

                    </Link>

                  );

                }
              )}

            </div>

          </section>

        )}


        {/* ====================================== */}
        {/* No Results */}
        {/* ====================================== */}

        {!loading &&
          file &&
          results.length === 0 &&
          !error && (

            <div
              className="
                mx-auto
                mt-10
                max-w-xl
                rounded-2xl
                border
                bg-white
                p-8
                text-center
              "
            >

              <div
                className="
                  text-4xl
                "
              >
                🔍
              </div>


              <h3
                className="
                  mt-4
                  font-semibold
                  text-gray-900
                "
              >
                No similar products found
              </h3>


              <p
                className="
                  mt-2
                  text-sm
                  text-gray-500
                "
              >
                Try another image with a
                clearer view of the product.
              </p>

            </div>

          )}

      </div>

    </main>

  );
}