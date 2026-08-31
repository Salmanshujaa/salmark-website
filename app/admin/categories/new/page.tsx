"use client";

import { useState } from "react";
import Link from "next/link";

import {
  uploadCategoryImage,
  createCategory,
} from "../../../../services/category.service";

import ImageEditor from "../../../../components/ImageEditor";

export default function NewCategoryPage() {
  const [name, setName] = useState("");

  const [image, setImage] =
    useState<File | null>(null);

  const [preview, setPreview] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [showEditor, setShowEditor] =
    useState(false);

  function handleImageChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit() {
    if (!name || !image) {
      alert(
        "Please enter category name and image"
      );
      return;
    }

    try {
      setLoading(true);

      const imageUrl =
        await uploadCategoryImage(image);

      await createCategory(
        name,
        imageUrl
      );

      alert(
        "Category created successfully"
      );

      window.location.href =
        "/admin/categories";

    } catch (error) {
      console.error(error);

      alert(
        "Something went wrong"
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="p-8 max-w-xl">

        <Link
          href="/admin/categories"
          className="
            inline-block
            mb-6
            text-blue-600
          "
        >
          ← Back to Categories
        </Link>

        <h1 className="text-2xl font-bold mb-6">
          Add New Category
        </h1>

        <div className="space-y-6">

          {/* Category Name */}
          <div>
            <label className="block mb-2 font-medium">
              Category Name
            </label>

            <input
              className="
                border
                rounded-lg
                p-3
                w-full
              "
              placeholder="Example: Bracelets"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
            />
          </div>

          {/* Category Image */}
          <div>
            <label className="block mb-2 font-medium">
              Category Image
            </label>

            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />

            {preview && (
              <div className="mt-4">

                <p className="text-sm text-gray-500 mb-2">
                  Image Preview
                </p>

                <img
                  src={preview}
                  className="
                    w-48
                    h-48
                    object-cover
                    rounded-xl
                    border
                  "
                  alt="Preview"
                />

                <button
                  type="button"
                  onClick={() => setShowEditor(true)}
                  className="
                    mt-3
                    rounded-lg
                    border
                    px-4
                    py-2
                    font-medium
                    hover:bg-gray-50
                  "
                >
                  🎨 Edit Image
                </button>

              </div>
            )}
          </div>

          {/* Save Category */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="
              bg-black
              text-white
              px-6
              py-3
              rounded-lg
              disabled:opacity-50
            "
          >
            {loading
              ? "Saving..."
              : "Save Category"
            }
          </button>

        </div>
      </div>

      {/* Image Editor Modal */}
      {showEditor && image && (
        <ImageEditor
          files={[image]}
          onComplete={(editedFiles) => {
            const editedImage = editedFiles[0];

            if (editedImage) {
              setImage(editedImage);
              setPreview(
                URL.createObjectURL(editedImage)
              );
            }

            setShowEditor(false);
          }}
          onCancel={() => {
            setShowEditor(false);
          }}
        />
      )}
    </>
  );
}