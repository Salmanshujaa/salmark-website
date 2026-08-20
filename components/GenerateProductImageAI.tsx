"use client";

import { useState } from "react";

interface GenerateProductImageAIProps {
  productId: string;
  productName: string;
  categoryName: string;
  imageUrl: string;
}

export default function GenerateProductImageAI({
  productId,
  productName,
  categoryName,
  imageUrl,
}: GenerateProductImageAIProps) {
  const [generatedImage, setGeneratedImage] =
    useState<string>("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [saving, setSaving] =
    useState(false);

  async function generateImage() {
    try {
      setLoading(true);
      setError("");
      setGeneratedImage("");

      const response = await fetch(
        "/api/ai/image",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            productId,
            productName,
            category: categoryName,
            imageUrl,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ||
            "Failed to generate product image"
        );
      }

      if (!data.imageUrl) {
        throw new Error(
          "AI did not return an image"
        );
      }

      setGeneratedImage(data.imageUrl);

    } catch (error) {
      console.error(
        "GENERATE IMAGE ERROR:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to generate product image"
      );

    } finally {
      setLoading(false);
    }
  }

  async function useThisImage() {
    if (!generatedImage) return;

    try {
      setSaving(true);
      setError("");

      const response = await fetch(
        "/api/ai/image/save",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            productId,
            imageUrl: generatedImage,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ||
            "Failed to save image"
        );
      }

      window.location.reload();

    } catch (error) {
      console.error(
        "SAVE AI IMAGE ERROR:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to save image"
      );

    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-8 space-y-5">

      <div className="border rounded-xl p-5">

        <div className="flex items-center justify-between gap-4">

          <div>

            <h2 className="text-lg font-bold">
              AI Product Image
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Create a professional product
              photo while keeping the original
              product design.
            </p>

          </div>

          <button
            type="button"
            onClick={generateImage}
            disabled={loading}
            className="
              bg-purple-600
              hover:bg-purple-700
              disabled:opacity-50
              disabled:cursor-not-allowed
              text-white
              px-5
              py-3
              rounded-lg
              font-semibold
              whitespace-nowrap
            "
          >
            {loading
              ? "Generating..."
              : "🎨 Generate AI Product Photo"}
          </button>

        </div>


        {error && (

          <div
            className="
              mt-4
              rounded-lg
              border
              border-red-300
              bg-red-50
              text-red-700
              p-3
              text-sm
            "
          >
            {error}
          </div>

        )}


        {generatedImage && (

          <div className="mt-6">

            <h3 className="font-semibold mb-4">
              AI Generated Image
            </h3>


            <div
              className="
                grid
                grid-cols-1
                md:grid-cols-2
                gap-5
              "
            >

              {/* Original */}

              <div>

                <p className="text-sm font-medium mb-2">
                  Original
                </p>

                <div
                  className="
                    border
                    rounded-xl
                    overflow-hidden
                    bg-gray-50
                  "
                >

                  <img
                    src={imageUrl}
                    alt={productName}
                    className="
                      w-full
                      h-auto
                      object-contain
                    "
                  />

                </div>

              </div>


              {/* Generated */}

              <div>

                <p className="text-sm font-medium mb-2">
                  AI Result
                </p>

                <div
                  className="
                    border
                    rounded-xl
                    overflow-hidden
                    bg-gray-50
                  "
                >

                  <img
                    src={generatedImage}
                    alt={`${productName} AI`}
                    className="
                      w-full
                      h-auto
                      object-contain
                    "
                  />

                </div>

              </div>

            </div>


            <div className="flex gap-3 mt-5">

              <button
                type="button"
                onClick={useThisImage}
                disabled={saving}
                className="
                  bg-green-600
                  hover:bg-green-700
                  disabled:opacity-50
                  text-white
                  px-5
                  py-3
                  rounded-lg
                  font-semibold
                "
              >
                {saving
                  ? "Saving..."
                  : "✅ Use This Image"}
              </button>


              <button
                type="button"
                onClick={generateImage}
                disabled={loading}
                className="
                  border
                  px-5
                  py-3
                  rounded-lg
                  font-semibold
                  hover:bg-gray-50
                "
              >
                🔄 Generate Again
              </button>

            </div>

          </div>

        )}

      </div>

    </div>
  );
}