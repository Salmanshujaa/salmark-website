"use client";

import { useCallback, useEffect, useState } from "react";
import Cropper, {
  type Area,
  type Point,
} from "react-easy-crop";
import imageCompression from "browser-image-compression";

interface Props {
  files: File[];
  onComplete: (files: File[]) => void;
  onCancel: () => void;
}

export default function ImageEditor({
  files,
  onComplete,
  onCancel,
}: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const [imageUrl, setImageUrl] = useState("");

  const [crop, setCrop] = useState<Point>({
    x: 0,
    y: 0,
  });

  const [zoom, setZoom] = useState(1);

  const [rotation, setRotation] = useState(0);

  const [croppedAreaPixels, setCroppedAreaPixels] =
    useState<Area | null>(null);

  const [results, setResults] = useState<File[]>([]);

  const [loading, setLoading] = useState(false);

  // ============================================
  // LOAD IMAGE
  // ============================================

  useEffect(() => {
    const file = files[currentIndex];

    if (!file) {
      return;
    }

    const url = URL.createObjectURL(file);

    setImageUrl(url);

    setCrop({
      x: 0,
      y: 0,
    });

    setZoom(1);

    setRotation(0);

    setCroppedAreaPixels(null);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [files, currentIndex]);

  // ============================================
  // CROP COMPLETE
  // ============================================

  const onCropComplete = useCallback(
    (_: Area, croppedPixels: Area) => {
      setCroppedAreaPixels(croppedPixels);
    },
    []
  );

  // ============================================
  // ROTATED IMAGE
  // ============================================

  async function getRotatedImage(
    imageSrc: string,
    rotation: number
  ): Promise<HTMLCanvasElement> {
    const image = new Image();

    image.src = imageSrc;

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();

      image.onerror = () =>
        reject(
          new Error("Failed to load image.")
        );
    });

    const radians =
      (rotation * Math.PI) / 180;

    const sin = Math.abs(Math.sin(radians));
    const cos = Math.abs(Math.cos(radians));

    const width =
      image.width * cos +
      image.height * sin;

    const height =
      image.width * sin +
      image.height * cos;

    const canvas =
      document.createElement("canvas");

    canvas.width = Math.round(width);
    canvas.height = Math.round(height);

    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error(
        "Canvas is not supported."
      );
    }

    ctx.translate(
      canvas.width / 2,
      canvas.height / 2
    );

    ctx.rotate(radians);

    ctx.drawImage(
      image,
      -image.width / 2,
      -image.height / 2
    );

    return canvas;
  }

  // ============================================
  // CREATE FINAL IMAGE
  // ============================================

  async function createCroppedImage() {
    if (
      !imageUrl ||
      !croppedAreaPixels ||
      !files[currentIndex]
    ) {
      return null;
    }

    /*
     * Create rotated source image.
     */

    const rotatedCanvas =
      await getRotatedImage(
        imageUrl,
        rotation
      );

    /*
     * Crop canvas.
     */

    const cropCanvas =
      document.createElement("canvas");

    const ctx =
      cropCanvas.getContext("2d");

    if (!ctx) {
      return null;
    }

    const cropWidth =
      Math.round(
        croppedAreaPixels.width
      );

    const cropHeight =
      Math.round(
        croppedAreaPixels.height
      );

    cropCanvas.width = 800;
    cropCanvas.height = 800;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    ctx.drawImage(
      rotatedCanvas,

      Math.round(
        croppedAreaPixels.x
      ),

      Math.round(
        croppedAreaPixels.y
      ),

      cropWidth,
      cropHeight,

      0,
      0,
      800,
      800
    );

    /*
     * Convert to WebP.
     */

    const blob =
      await new Promise<Blob | null>(
        (resolve) =>
          cropCanvas.toBlob(
            resolve,
            "image/webp",
            0.9
          )
      );

    if (!blob) {
      return null;
    }

    const originalName =
      files[currentIndex].name.replace(
        /\.[^/.]+$/,
        ""
      );

    const editedFile =
      new File(
        [blob],
        `${originalName}.webp`,
        {
          type: "image/webp",
        }
      );

    /*
     * Compress.
     */

    const compressed =
      await imageCompression(
        editedFile,
        {
          maxSizeMB: 0.4,
          maxWidthOrHeight: 800,
          useWebWorker: true,
          fileType: "image/webp",
        }
      );

    return compressed;
  }

  // ============================================
  // SAVE CURRENT IMAGE
  // ============================================

  async function saveCurrent() {
    try {
      setLoading(true);

      const edited =
        await createCroppedImage();

      if (!edited) {
        throw new Error(
          "Failed to process image."
        );
      }

      const updatedResults = [
        ...results,
        edited,
      ];

      /*
       * More images remaining.
       */

      if (
        currentIndex + 1 <
        files.length
      ) {
        setResults(
          updatedResults
        );

        setCurrentIndex(
          currentIndex + 1
        );

        return;
      }

      /*
       * All images finished.
       */

      onComplete(
        updatedResults
      );
    } catch (error) {
      console.error(
        "IMAGE EDIT ERROR:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Failed to process image."
      );
    } finally {
      setLoading(false);
    }
  }

  // ============================================
  // ZOOM BUTTONS
  // ============================================

  function zoomIn() {
    setZoom((value) =>
      Math.min(
        3,
        Number(
          (value + 0.1).toFixed(1)
        )
      )
    );
  }

  function zoomOut() {
    setZoom((value) =>
      Math.max(
        1,
        Number(
          (value - 0.1).toFixed(1)
        )
      )
    );
  }

  // ============================================
  // ROTATION BUTTONS
  // ============================================

  function rotateLeft() {
    setRotation(
      (value) => value - 90
    );
  }

  function rotateRight() {
    setRotation(
      (value) => value + 90
    );
  }

  // ============================================
  // RESET
  // ============================================

  function resetEditor() {
    setCrop({
      x: 0,
      y: 0,
    });

    setZoom(1);

    setRotation(0);
  }

  // ============================================
  // RENDER
  // ============================================

  return (
    <div
      className="
        fixed
        inset-0
        z-[100]
        flex
        items-center
        justify-center
        bg-black/80
        p-3
        md:p-6
      "
    >
      <div
        className="
          flex
          h-[95vh]
          w-full
          max-w-6xl
          flex-col
          overflow-hidden
          rounded-2xl
          bg-white
          shadow-2xl
        "
      >

        {/* ================================= */}
        {/* HEADER */}
        {/* ================================= */}

        <div
          className="
            flex
            items-center
            justify-between
            border-b
            px-5
            py-4
          "
        >
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              🎨 Edit Product Image
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Image {currentIndex + 1} /{" "}
              {files.length}
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="
              rounded-lg
              px-3
              py-2
              text-xl
              text-gray-500
              transition
              hover:bg-gray-100
            "
          >
            ✕
          </button>
        </div>


        {/* ================================= */}
        {/* EDITOR */}
        {/* ================================= */}

        <div
          className="
            relative
            min-h-0
            flex-1
            bg-gray-950
          "
        >
          {imageUrl && (
            <Cropper
              image={imageUrl}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={1}
              minZoom={1}
              maxZoom={3}
              restrictPosition={false}
              showGrid={true}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onRotationChange={
                setRotation
              }
              onCropComplete={
                onCropComplete
              }
            />
          )}

          {/* MOVE HINT */}

          <div
            className="
              pointer-events-none
              absolute
              bottom-4
              left-1/2
              -translate-x-1/2
              rounded-full
              bg-black/60
              px-4
              py-2
              text-xs
              text-white
            "
          >
            🖐 Drag image to move
          </div>
        </div>


        {/* ================================= */}
        {/* CONTROLS */}
        {/* ================================= */}

        <div
          className="
            max-h-[38vh]
            overflow-y-auto
            border-t
            bg-white
            px-5
            py-4
          "
        >

          {/* ZOOM */}

          <div className="mb-4">

            <div
              className="
                mb-2
                flex
                items-center
                justify-between
              "
            >
              <span className="font-semibold text-gray-700">
                🔍 Zoom
              </span>

              <span className="text-sm text-gray-500">
                {zoom.toFixed(1)}x
              </span>
            </div>

            <div className="flex items-center gap-3">

              <button
                type="button"
                onClick={zoomOut}
                disabled={
                  loading ||
                  zoom <= 1
                }
                className="
                  h-10
                  w-10
                  rounded-lg
                  border
                  text-lg
                  font-bold
                  hover:bg-gray-50
                  disabled:opacity-40
                "
              >
                −
              </button>

              <input
                type="range"
                min="1"
                max="3"
                step="0.1"
                value={zoom}
                onChange={(e) =>
                  setZoom(
                    Number(
                      e.target.value
                    )
                  )
                }
                disabled={loading}
                className="
                  flex-1
                  cursor-pointer
                "
              />

              <button
                type="button"
                onClick={zoomIn}
                disabled={
                  loading ||
                  zoom >= 3
                }
                className="
                  h-10
                  w-10
                  rounded-lg
                  border
                  text-lg
                  font-bold
                  hover:bg-gray-50
                  disabled:opacity-40
                "
              >
                +
              </button>

            </div>
          </div>


          {/* ROTATION */}

          <div className="mb-4">

            <div
              className="
                mb-2
                flex
                items-center
                justify-between
              "
            >
              <span className="font-semibold text-gray-700">
                🔄 Rotate
              </span>

              <span className="text-sm text-gray-500">
                {Math.round(
                  rotation
                )}°
              </span>
            </div>

            <div className="flex gap-3">

              <button
                type="button"
                onClick={rotateLeft}
                disabled={loading}
                className="
                  flex-1
                  rounded-lg
                  border
                  px-4
                  py-2.5
                  font-medium
                  hover:bg-gray-50
                "
              >
                ↶ Rotate Left
              </button>

              <button
                type="button"
                onClick={rotateRight}
                disabled={loading}
                className="
                  flex-1
                  rounded-lg
                  border
                  px-4
                  py-2.5
                  font-medium
                  hover:bg-gray-50
                "
              >
                ↷ Rotate Right
              </button>

            </div>
          </div>


          {/* POSITION */}

          <div
            className="
              mb-4
              rounded-lg
              bg-gray-50
              p-3
              text-sm
              text-gray-600
            "
          >
            <strong>
              🖐 Move:
            </strong>{" "}
            اضغط واسحب الصورة داخل الإطار
            لتحريكها.
          </div>


          {/* ACTIONS */}

          <div
            className="
              flex
              flex-wrap
              items-center
              justify-between
              gap-3
            "
          >

            <button
              type="button"
              onClick={resetEditor}
              disabled={loading}
              className="
                rounded-lg
                border
                px-4
                py-2.5
                font-medium
                text-gray-700
                hover:bg-gray-50
                disabled:opacity-50
              "
            >
              ↺ Reset
            </button>


            <div className="flex gap-3">

              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className="
                  rounded-lg
                  bg-gray-200
                  px-5
                  py-2.5
                  font-medium
                  text-gray-800
                  hover:bg-gray-300
                  disabled:opacity-50
                "
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={saveCurrent}
                disabled={loading}
                className="
                  rounded-lg
                  bg-blue-600
                  px-5
                  py-2.5
                  font-semibold
                  text-white
                  hover:bg-blue-700
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                {loading
                  ? "Processing..."
                  : currentIndex + 1 <
                    files.length
                  ? "Save & Next →"
                  : "✓ Save Image"}
              </button>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}