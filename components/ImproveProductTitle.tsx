"use client";

import { useState } from "react";

interface ImproveProductTitleProps {
  productName: string;
  categoryName: string;
  modelNumber?: string;
  specifications?: unknown;
}

export default function ImproveProductTitle({
  productName,
  categoryName,
  modelNumber,
  specifications,
}: ImproveProductTitleProps) {
  const [title, setTitle] = useState(productName || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function improveTitle() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "/api/ai/title",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: title,
            category: categoryName,
            model_number: modelNumber,
            specifications,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ||
            "Failed to improve product title"
        );
      }

      setTitle(data.title || title);
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Failed to improve product title"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">

      <div className="flex items-center justify-between">

        <label className="block font-semibold">
          Product Name
        </label>

        <button
          type="button"
          onClick={improveTitle}
          disabled={loading}
          className="
            bg-purple-600
            hover:bg-purple-700
            disabled:opacity-50
            disabled:cursor-not-allowed
            text-white
            px-4
            py-2
            rounded-lg
            text-sm
            font-medium
            transition
          "
        >
          {loading
            ? "Improving..."
            : "✨ Improve Product Title"}
        </button>

      </div>

      {error && (
        <div
          className="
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

      <input
        name="name"
        value={title}
        onChange={(e) =>
          setTitle(e.target.value)
        }
        className="
          w-full
          border
          p-3
          rounded-lg
          focus:outline-none
          focus:ring-2
          focus:ring-purple-500
        "
        placeholder="Product name..."
      />

    </div>
  );
}