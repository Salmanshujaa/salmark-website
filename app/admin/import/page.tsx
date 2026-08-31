"use client";

import { useState } from "react";

export default function ImportProductsPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleImport(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const res = await fetch("/api/import-products", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data?.error || "Import failed"
        );
      }

      setMessage(
        `Import completed: ${data?.imported ?? 0} new products, ${data?.updated ?? 0} updated`
      );

      form.reset();
    } catch (error: any) {
      console.error("IMPORT ERROR:", error);

      setMessage(
        error?.message || "Import failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-4xl mx-auto p-10">

      <h1 className="text-3xl font-bold mb-8">
        Import Products
      </h1>

      <form
        onSubmit={handleImport}
        className="bg-white p-6 rounded-xl shadow space-y-6"
      >

        {/* Excel File */}
        <div>
          <label className="block mb-2 font-medium">
            Excel File
          </label>

          <input
            type="file"
            name="file"
            accept=".xlsx,.xls"
            required
            className="border p-2 rounded w-full"
          />
        </div>

        {/* Images */}
        <div>
          <label className="block mb-2 font-medium">
            Product Images
          </label>

          <input
            type="file"
            name="images"
            accept="image/*"
            multiple
            required
            className="border p-2 rounded w-full"
          />

          <p className="text-sm text-gray-500 mt-2">
            Select product images manually for this test.
            Image name must match the Model number.
            Example: A1001.jpg
          </p>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg disabled:opacity-50"
        >
          {loading
            ? "Importing..."
            : "Import Products"}
        </button>

        {/* Message */}
        {message && (
          <p className="mt-4">
            {message}
          </p>
        )}

      </form>
    </main>
  );
}