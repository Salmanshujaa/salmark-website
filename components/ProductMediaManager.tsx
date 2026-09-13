"use client";

import { useState } from "react";

import {
  DndContext,
  closestCenter,
  type DragEndEvent,
} from "@dnd-kit/core";

import {
  arrayMove,
  SortableContext,
  useSortable,
  rectSortingStrategy,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

import ImageEditor from "./ImageEditor";

import {
  deleteProductMedia,
  uploadProductImages,
  setCoverImage,
  updateProductMediaImage,
  updateProductMediaOrder,
} from "../app/admin/edit/[id]/actions";

interface ProductImage {
  id: number;
  url: string;
  is_cover: boolean;
  sortorder?: number;
}

interface Props {
  productId: number;
  media?: ProductImage[];
}

interface SortableImageProps {
  image: ProductImage;
  index: number;
  loading: boolean;
  onEdit: (image: ProductImage) => void;
  onDelete: (id: number) => void;
  onCover: (id: number) => void;
  onPreview: (image: ProductImage) => void;
}

/* =========================================================
   IMAGE OPTIMIZATION
   ========================================================= */

/**
 * Creates an optimized Supabase Storage image URL.
 *
 * IMPORTANT:
 * - Grid images use a small 500px version.
 * - Preview uses a larger 1400px version.
 * - The original URL is preserved for editing.
 *
 * If the URL is not a Supabase Storage public URL,
 * the original URL is returned unchanged.
 */
function getSupabaseImageUrl(
  url: string,
  width: number,
  quality: number
): string {
  if (!url) {
    return url;
  }

  try {
    const parsed = new URL(url);

    const publicStorageMarker =
      "/storage/v1/object/public/";

    if (
      !parsed.pathname.includes(
        publicStorageMarker
      )
    ) {
      return url;
    }

    const renderPath =
      parsed.pathname.replace(
        publicStorageMarker,
        "/storage/v1/render/image/public/"
      );

    parsed.pathname = renderPath;

    parsed.searchParams.set(
      "width",
      width.toString()
    );

    parsed.searchParams.set(
      "quality",
      quality.toString()
    );

    return parsed.toString();
  } catch {
    return url;
  }
}

/**
 * Small image used by the admin grid.
 *
 * This prevents the browser from loading the
 * full-resolution product original for every card.
 */
function getThumbnailUrl(url: string): string {
  return getSupabaseImageUrl(
    url,
    500,
    70
  );
}

/**
 * Larger image used only inside the preview modal.
 *
 * Still much smaller than loading a huge original
 * when the original image is very large.
 */
function getPreviewUrl(url: string): string {
  return getSupabaseImageUrl(
    url,
    1400,
    80
  );
}

/* =========================================================
   SORTABLE IMAGE CARD
   ========================================================= */

function SortableImageCard({
  image,
  index,
  loading,
  onEdit,
  onDelete,
  onCover,
  onPreview,
}: SortableImageProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: image.id,
  });

  const style = {
    transform: CSS.Transform.toString(
      transform
    ),
    transition,
    zIndex: isDragging
      ? 50
      : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={`
        group
        overflow-hidden
        rounded-2xl
        border
        bg-white
        shadow-sm
        transition
        ${
          isDragging
            ? "scale-105 shadow-2xl ring-2 ring-blue-500"
            : "hover:-translate-y-1 hover:shadow-lg"
        }
      `}
    >
      {/* =================================================
          IMAGE
      ================================================= */}

      <div
        className="
          relative
          aspect-square
          cursor-grab
          overflow-hidden
          bg-gray-100
          active:cursor-grabbing
        "
        {...listeners}
        onClick={() =>
          onPreview(image)
        }
      >
        <img
          src={getThumbnailUrl(
            image.url
          )}
          alt="Product image"
          loading="lazy"
          decoding="async"
          className="
            h-full
            w-full
            object-cover
            transition
            duration-300
            group-hover:scale-105
          "
        />

        {/* IMAGE NUMBER */}

        <span
          className="
            absolute
            left-3
            top-3
            flex
            h-8
            w-8
            items-center
            justify-center
            rounded-full
            bg-black/75
            text-xs
            font-bold
            text-white
          "
        >
          {index + 1}
        </span>

        {/* COVER */}

        {image.is_cover && (
          <span
            className="
              absolute
              right-3
              top-3
              rounded-full
              bg-yellow-400
              px-3
              py-1
              text-xs
              font-bold
              text-black
              shadow
            "
          >
            ⭐ Cover
          </span>
        )}

        {/* DRAG HINT */}

        <div
          className="
            absolute
            bottom-3
            left-1/2
            -translate-x-1/2
            rounded-full
            bg-black/70
            px-3
            py-1
            text-xs
            text-white
            opacity-0
            transition
            group-hover:opacity-100
          "
        >
          ↕ Drag to reorder
        </div>
      </div>

      {/* =================================================
          INFO
      ================================================= */}

      <div className="p-3">
        <div
          className="
            mb-3
            flex
            items-center
            justify-between
          "
        >
          <span className="text-xs text-gray-500">
            Image {index + 1}
          </span>

          {image.is_cover && (
            <span
              className="
                text-xs
                font-semibold
                text-yellow-600
              "
            >
              Main Image
            </span>
          )}
        </div>

        {/* =================================================
            ACTIONS
        ================================================= */}

        <div
          className="
            grid
            grid-cols-2
            gap-2
          "
        >
          {/* EDIT */}

          <button
            type="button"
            onClick={() =>
              onEdit(image)
            }
            disabled={loading}
            className="
              rounded-lg
              border
              px-3
              py-2
              text-xs
              font-semibold
              text-gray-700
              transition
              hover:bg-gray-50
              disabled:opacity-50
            "
          >
            ✏️ Edit
          </button>

          {/* COVER */}

          {!image.is_cover ? (
            <button
              type="button"
              onClick={() =>
                onCover(image.id)
              }
              disabled={loading}
              className="
                rounded-lg
                bg-blue-600
                px-3
                py-2
                text-xs
                font-semibold
                text-white
                transition
                hover:bg-blue-700
                disabled:opacity-50
              "
            >
              ⭐ Cover
            </button>
          ) : (
            <div
              className="
                flex
                items-center
                justify-center
                rounded-lg
                bg-yellow-50
                px-3
                py-2
                text-xs
                font-semibold
                text-yellow-700
              "
            >
              ✓ Main
            </div>
          )}

          {/* DELETE */}

          {!image.is_cover && (
            <button
              type="button"
              onClick={() =>
                onDelete(image.id)
              }
              disabled={loading}
              className="
                col-span-2
                rounded-lg
                border
                border-red-200
                px-3
                py-2
                text-xs
                font-semibold
                text-red-600
                transition
                hover:bg-red-50
                disabled:opacity-50
              "
            >
              🗑️ Delete Image
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   MAIN COMPONENT
   ========================================================= */

export default function ProductMediaManager({
  productId,
  media = [],
}: Props) {
  const [images, setImages] =
    useState<ProductImage[]>(
      [...media].sort(
        (a, b) =>
          (a.sortorder ?? 0) -
          (b.sortorder ?? 0)
      )
    );

  const [loading, setLoading] =
    useState(false);

  const [selectedFiles, setSelectedFiles] =
    useState<File[]>([]);

  const [showEditor, setShowEditor] =
    useState(false);

  const [editingImageId, setEditingImageId] =
    useState<number | null>(null);

  const [previewImage, setPreviewImage] =
    useState<ProductImage | null>(null);

  /* =======================================================
     DRAG END
  ======================================================= */

  async function handleDragEnd(
    event: DragEndEvent
  ) {
    const { active, over } = event;

    if (
      !over ||
      active.id === over.id
    ) {
      return;
    }

    const oldIndex =
      images.findIndex(
        (image) =>
          image.id === active.id
      );

    const newIndex =
      images.findIndex(
        (image) =>
          image.id === over.id
      );

    if (
      oldIndex === -1 ||
      newIndex === -1
    ) {
      return;
    }

    const previousImages = images;

    const reordered = arrayMove(
      images,
      oldIndex,
      newIndex
    );

    setImages(reordered);

    try {
      setLoading(true);

      await updateProductMediaOrder(
        productId,
        reordered.map(
          (image) => image.id
        )
      );
    } catch (error: unknown) {
      console.error(
        "REORDER ERROR:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Failed to save image order."
      );

      setImages(
        previousImages
      );
    } finally {
      setLoading(false);
    }
  }

  /* =======================================================
     DELETE
  ======================================================= */

  async function handleDelete(
    id: number
  ) {
    const confirmed = confirm(
      "Are you sure you want to delete this image?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setLoading(true);

      await deleteProductMedia(id);

      setImages((previous) =>
        previous.filter(
          (image) =>
            image.id !== id
        )
      );
    } catch (error: unknown) {
      console.error(
        "DELETE IMAGE ERROR:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Failed to delete image."
      );
    } finally {
      setLoading(false);
    }
  }

  /* =======================================================
     UPLOAD
  ======================================================= */

  function handleUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const files = e.target.files;

    if (
      !files ||
      files.length === 0
    ) {
      return;
    }

    const selected =
      Array.from(files);

    if (
      images.length +
        selected.length >
      10
    ) {
      alert(
        `You can only have 10 images maximum. You currently have ${images.length}.`
      );

      e.target.value = "";

      return;
    }

    setSelectedFiles(
      selected
    );

    setEditingImageId(null);
    setShowEditor(true);

    e.target.value = "";
  }

  /* =======================================================
     UPLOAD EDITED IMAGES
  ======================================================= */

  async function uploadEditedImages(
    files: File[]
  ) {
    try {
      setLoading(true);

      const formData =
        new FormData();

      formData.append(
        "product_id",
        productId.toString()
      );

      files.forEach(
        (file) => {
          formData.append(
            "images",
            file
          );
        }
      );

      await uploadProductImages(
        formData
      );

      setShowEditor(false);
      setSelectedFiles([]);

      window.location.reload();
    } catch (error: unknown) {
      console.error(
        "UPLOAD IMAGE ERROR:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Failed to upload images."
      );
    } finally {
      setLoading(false);
    }
  }

  /* =======================================================
     EDIT EXISTING IMAGE
  ======================================================= */

  async function handleEditImage(
    image: ProductImage
  ) {
    try {
      setLoading(true);

      /*
       * IMPORTANT:
       *
       * Editing intentionally loads the ORIGINAL image.
       *
       * We do NOT use getThumbnailUrl() here because
       * ImageEditor needs the highest-quality source
       * available for crop / zoom / rotate / WebP export.
       *
       * This request only happens after the admin clicks Edit.
       */

      const response =
        await fetch(image.url);

      if (!response.ok) {
        throw new Error(
          "Failed to load image."
        );
      }

      const blob =
        await response.blob();

      const file = new File(
        [blob],
        `product-${image.id}.webp`,
        {
          type:
            blob.type ||
            "image/webp",
        }
      );

      setSelectedFiles([
        file,
      ]);

      setEditingImageId(
        image.id
      );

      setShowEditor(true);
    } catch (error: unknown) {
      console.error(
        "EDIT IMAGE ERROR:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Failed to open image editor."
      );
    } finally {
      setLoading(false);
    }
  }

  /* =======================================================
     SAVE EDITED EXISTING IMAGE
  ======================================================= */

  async function saveEditedExistingImage(
    files: File[]
  ) {
    if (
      editingImageId === null ||
      files.length === 0
    ) {
      return;
    }

    try {
      setLoading(true);

      await updateProductMediaImage(
        editingImageId,
        files[0]
      );

      setShowEditor(false);
      setSelectedFiles([]);
      setEditingImageId(null);

      window.location.reload();
    } catch (error: unknown) {
      console.error(
        "UPDATE IMAGE ERROR:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Failed to update image."
      );
    } finally {
      setLoading(false);
    }
  }

  /* =======================================================
     COVER
  ======================================================= */

  async function makeCover(
    id: number
  ) {
    try {
      setLoading(true);

      await setCoverImage(
        id,
        productId
      );

      setImages((previous) =>
        previous.map(
          (image) => ({
            ...image,
            is_cover:
              image.id === id,
          })
        )
      );
    } catch (error: unknown) {
      console.error(
        "MAKE COVER ERROR:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Failed to update cover image."
      );
    } finally {
      setLoading(false);
    }
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className="mt-0">
      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          mb-5
          flex
          flex-col
          gap-4
          rounded-2xl
          border
          bg-white
          p-5
          shadow-sm
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        <div>
          <div
            className="
              flex
              items-center
              gap-3
            "
          >
            <h2
              className="
                text-xl
                font-bold
                text-gray-900
              "
            >
              Product Images
            </h2>

            <span
              className="
                rounded-full
                bg-gray-100
                px-3
                py-1
                text-sm
                font-semibold
                text-gray-700
              "
            >
              {images.length} / 10
            </span>
          </div>

          <p
            className="
              mt-1
              text-sm
              text-gray-500
            "
          >
            Drag images to change
            their order. The ⭐ Cover
            image is the main product
            image.
          </p>
        </div>

        {images.length < 10 && (
          <label
            className="
              inline-flex
              cursor-pointer
              items-center
              justify-center
              gap-2
              rounded-xl
              bg-black
              px-5
              py-3
              text-sm
              font-semibold
              text-white
              transition
              hover:bg-gray-800
            "
          >
            <span className="text-lg">
              +
            </span>

            Add Images

            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={
                handleUpload
              }
              disabled={loading}
            />
          </label>
        )}
      </div>

      {/* =================================================
          PROGRESS
      ================================================= */}

      <div className="mb-6">
        <div
          className="
            mb-2
            flex
            justify-between
            text-xs
            text-gray-500
          "
        >
          <span>
            Image capacity
          </span>

          <span>
            {images.length} of 10
          </span>
        </div>

        <div
          className="
            h-2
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
              transition-all
            "
            style={{
              width: `${Math.min(
                (images.length / 10) *
                  100,
                100
              )}%`,
            }}
          />
        </div>
      </div>

      {/* =================================================
          IMAGE GRID
      ================================================= */}

      {images.length > 0 && (
        <DndContext
          collisionDetection={
            closestCenter
          }
          onDragEnd={
            handleDragEnd
          }
        >
          <SortableContext
            items={images.map(
              (image) =>
                image.id
            )}
            strategy={
              rectSortingStrategy
            }
          >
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
              {images.map(
                (
                  image,
                  index
                ) => (
                  <SortableImageCard
                    key={
                      image.id
                    }
                    image={
                      image
                    }
                    index={
                      index
                    }
                    loading={
                      loading
                    }
                    onEdit={
                      handleEditImage
                    }
                    onDelete={
                      handleDelete
                    }
                    onCover={
                      makeCover
                    }
                    onPreview={
                      setPreviewImage
                    }
                  />
                )
              )}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* =================================================
          EMPTY
      ================================================= */}

      {images.length === 0 && (
        <div
          className="
            rounded-2xl
            border-2
            border-dashed
            border-gray-200
            bg-gray-50
            p-10
            text-center
          "
        >
          <div className="text-4xl">
            🖼️
          </div>

          <h3 className="mt-3 font-semibold text-gray-900">
            No product images
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Add images to this product.
          </p>
        </div>
      )}

      {/* =================================================
          MAXIMUM
      ================================================= */}

      {images.length >= 10 && (
        <div
          className="
            mt-5
            rounded-xl
            border
            border-yellow-200
            bg-yellow-50
            p-4
            text-sm
            text-yellow-800
          "
        >
          ⚠️ Maximum of 10 images
          reached.
        </div>
      )}

      {/* =================================================
          LOADING
      ================================================= */}

      {loading && (
        <div
          className="
            mt-4
            text-sm
            text-gray-500
          "
        >
          Saving...
        </div>
      )}

      {/* =================================================
          EDITOR
      ================================================= */}

      {showEditor && (
        <ImageEditor
          files={
            selectedFiles
          }
          onComplete={
            editingImageId !==
            null
              ? saveEditedExistingImage
              : uploadEditedImages
          }
          onCancel={() => {
            setShowEditor(
              false
            );

            setSelectedFiles(
              []
            );

            setEditingImageId(
              null
            );
          }}
        />
      )}

      {/* =================================================
          PREVIEW
      ================================================= */}

      {previewImage && (
        <div
          className="
            fixed
            inset-0
            z-[90]
            flex
            items-center
            justify-center
            bg-black/80
            p-5
          "
          onClick={() =>
            setPreviewImage(null)
          }
        >
          <div
            className="
              relative
              max-h-[90vh]
              max-w-5xl
            "
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <img
              src={getPreviewUrl(
                previewImage.url
              )}
              alt="Product preview"
              loading="eager"
              decoding="async"
              className="
                max-h-[85vh]
                max-w-full
                rounded-xl
                object-contain
                shadow-2xl
              "
            />

            <button
              type="button"
              onClick={() =>
                setPreviewImage(
                  null
                )
              }
              className="
                absolute
                right-3
                top-3
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-full
                bg-black/70
                text-xl
                text-white
                transition
                hover:bg-black
              "
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </section>
  );
}