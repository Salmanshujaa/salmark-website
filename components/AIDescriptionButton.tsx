"use client";

interface Props {
  onClick: () => void;
  loading: boolean;
}

export default function AIDescriptionButton({
  onClick,
  loading,
}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="
      bg-purple-600
      hover:bg-purple-700
      disabled:bg-gray-400
      text-white
      px-4
      py-2
      rounded-lg
      transition
      "
    >
      {loading
        ? "Generating..."
        : "✨ Generate with AI"}
    </button>
  );
}