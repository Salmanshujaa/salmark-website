"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  getCategoryById,
  updateCategory,
  uploadCategoryImage,
} from "../../../../../services/category.service";

import ImageEditor from "../../../../../components/ImageEditor";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default function EditCategoryPage({
  params,
}: Props) {
  const [id, setId] = useState("");

  const [name, setName] = useState("");

  const [imageUrl, setImageUrl] =
    useState("");

  const [preview, setPreview] =
    useState<string | null>(null);

  const [file, setFile] =
    useState<File | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [showEditor, setShowEditor] =
    useState(false);

  const [editorFile, setEditorFile] =
    useState<File | null>(null);

  useEffect(() => {
    async function load() {
      const { id } = await params;

      setId(id);

      const category =
        await getCategoryById(id);

      setName(category.name);

      setImageUrl(
        category.image_url || ""
      );
    }

    load();
  }, [params]);

  function handleImageChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const selected =
      e.target.files?.[0];

    if (!selected) return;

    if (
      !selected.type.startsWith("image/")
    ) {
      alert("Please select an image");
      return;
    }

    setFile(selected);

    setPreview(
      URL.createObjectURL(selected)
    );

    setEditorFile(selected);
  }

  async function editCurrentImage() {
    try {
      setLoading(true);

      const sourceUrl =
        preview || imageUrl;

      if (!sourceUrl) {
        alert("No image available");
        return;
      }

      const response =
        await fetch(sourceUrl);

      if (!response.ok) {
        throw new Error(
          "Failed to load image for editing"
        );
      }

      const blob =
        await response.blob();

      const contentType =
        blob.type || "image/jpeg";

      const extension =
        contentType.includes("png")
          ? "png"
          : contentType.includes("webp")
          ? "webp"
          : "jpg";

      const currentFile =
        new File(
          [blob],
          `category-image.${extension}`,
          {
            type: contentType,
          }
        );

      setEditorFile(currentFile);

      setShowEditor(true);

    } catch (error) {
      console.error(error);

      alert(
        "Failed to prepare image for editing"
      );

    } finally {
      setLoading(false);
    }
  }

  async function save() {
    if (!id) return;

    try {
      setLoading(true);

      let newImage = imageUrl;

      if (file) {
        newImage =
          await uploadCategoryImage(file);
      }

      await updateCategory(
        id,
        {
          name,
          image_url: newImage,
        }
      );

      alert(
        "Category updated successfully"
      );

      window.location.href =
        "/admin/categories";

    } catch (error) {
      console.log(error);

      alert("Update failed");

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
          Edit Category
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
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
            />
          </div>

          {/* Current Image */}

          <div>
            <label className="block mb-2 font-medium">
              Category Image
            </label>

            {(preview || imageUrl) && (
              <div>
                <img
                  src={preview || imageUrl}
                  alt={name}
                  className="
                    w-48
                    h-48
                    object-cover
                    rounded-xl
                    border
                  "
                />

                <button
                  type="button"
                  onClick={editCurrentImage}
                  disabled={loading}
                  className="
                    mt-3
                    block
                    rounded-lg
                    border
                    px-4
                    py-2
                    font-medium
                    hover:bg-gray-50
                    disabled:opacity-50
                  "
                >
                  🎨 Edit Image
                </button>
              </div>
            )}
          </div>

          {/* Change Image */}

          <div>
            <label className="block mb-2 font-medium">
              Change Image
            </label>

            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />

            {preview && (
              <p className="mt-2 text-sm text-gray-500">
                New image selected
              </p>
            )}
          </div>

          {/* Save */}

          <button
            onClick={save}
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
              : "Save Changes"}
          </button>

        </div>
      </div>

      {/* Image Editor */}

      {showEditor && editorFile && (
        <ImageEditor
          files={[editorFile]}
          onComplete={(editedFiles) => {
            const editedImage =
              editedFiles[0];

            if (editedImage) {
              setFile(editedImage);

              setPreview(
                URL.createObjectURL(editedImage)
              );

              setEditorFile(editedImage);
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