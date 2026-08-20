"use client";

import { useState } from "react";

interface EditDescriptionAIProps {
  productName: string;
  categoryName: string;
  modelNumber?: string;
  specifications?: unknown;
  description: string;
}

export default function EditDescriptionAI({
  productName,
  categoryName,
  modelNumber,
  specifications,
  description,
}: EditDescriptionAIProps) {
  const [text, setText] = useState(description || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generate() {
    try {
      setLoading(true);
      setError("");

      const res = await fetch("/api/ai/description", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: productName,
          category: categoryName,
          model_number: modelNumber,
          specifications,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data?.error || "Failed to generate description"
        );
      }

      setText(data.description || "");
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Failed to generate description"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">

      <div className="flex items-center justify-between">

        <span className="text-sm text-gray-500">
          AI Product Assistant
        </span>

        <button
          type="button"
          onClick={generate}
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
            ? "Generating..."
            : "🤖 Generate Description"}
        </button>

      </div>

      {error && (
        <div className="
          rounded-lg
          border
          border-red-300
          bg-red-50
          text-red-700
          p-3
          text-sm
        ">
          {error}
        </div>
      )}

      <textarea
        name="description"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={6}
        className="
          w-full
          border
          p-3
          rounded-lg
          resize-y
          focus:outline-none
          focus:ring-2
          focus:ring-purple-500
        "
        placeholder="Product description..."
      />

    </div>
  );
}