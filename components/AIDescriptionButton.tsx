"use client";

import { RefObject } from "react";

interface Props {
  onClick?: () => void;
  loading?: boolean;

  productName?: string;
  categoryName?: string;

  descriptionRef?: RefObject<HTMLTextAreaElement | null>;
}

export default function AIDescriptionButton({
  onClick,
  loading = false,
}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="
        rounded-lg
        bg-purple-600
        px-4
        py-2
        font-medium
        text-white
        transition
        hover:bg-purple-700
        disabled:cursor-not-allowed
        disabled:bg-gray-400
        disabled:opacity-70
      "
    >
      {loading
        ? "Generating..."
        : "✨ Generate with AI"}
    </button>
  );
}