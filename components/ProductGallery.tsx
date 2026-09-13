"use client";

import Image from "next/image";
import { useState } from "react";

interface Media {
  id: number;
  type: string;
  url: string;
}

export default function ProductGallery({
  media,
}: {
  media: Media[];
}) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);

  if (!media || media.length === 0) {
    return (
      <div className="h-[550px] bg-gray-200 rounded-2xl flex items-center justify-center">
        No Image
      </div>
    );
  }

  const current = media[index];

  function next() {
    setIndex((prev) => (prev + 1) % media.length);
  }

  function previous() {
    setIndex(
      (prev) => (prev - 1 + media.length) % media.length
    );
  }

  return (
    <div>

      {/* ==========================
          Main Media
      ========================== */}

      <div
        className="
          relative
          bg-[#f8f5ef]
          rounded-3xl
          p-8
        "
      >

        {/* Previous */}

        <button
          onClick={previous}
          aria-label="Previous image"
          className="
            absolute
            left-4
            top-1/2
            -translate-y-1/2
            z-10
            bg-black
            text-white
            rounded-full
            w-10
            h-10
            flex
            items-center
            justify-center
            text-2xl
            hover:bg-gray-800
            transition
          "
        >
          ‹
        </button>


        {/* ==========================
            Current Media
        ========================== */}

        {current.type === "video" ? (

          <video
            src={current.url}
            controls
            preload="metadata"
            className="
              w-full
              h-[550px]
              object-contain
              rounded-2xl
            "
          />

        ) : (

          <div
            className="
              relative
              w-full
              h-[550px]
            "
          >

            <Image
              src={current.url}
              alt="Product image"
              fill
              priority={index === 0}
              sizes="
                (max-width: 1023px) 100vw,
                50vw
              "
              className="
                object-cover
                rounded-2xl
                cursor-zoom-in
              "
              onClick={() => setZoom(true)}
            />

          </div>

        )}


        {/* Next */}

        <button
          onClick={next}
          aria-label="Next image"
          className="
            absolute
            right-4
            top-1/2
            -translate-y-1/2
            z-10
            bg-black
            text-white
            rounded-full
            w-10
            h-10
            flex
            items-center
            justify-center
            text-2xl
            hover:bg-gray-800
            transition
          "
        >
          ›
        </button>

      </div>


      {/* ==========================
          Thumbnails
      ========================== */}

      <div
        className="
          flex
          gap-3
          mt-5
          overflow-x-auto
          pb-2
        "
      >

        {media.map((item, i) => (

          <button
            key={item.id}
            onClick={() => setIndex(i)}
            aria-label={`View image ${i + 1}`}
            className={`
              shrink-0
              border
              rounded-xl
              p-1
              transition
              ${
                i === index
                  ? "border-black"
                  : "border-gray-200"
              }
            `}
          >

            {item.type === "video" ? (

              <video
                src={item.url}
                preload="metadata"
                className="
                  w-20
                  h-20
                  object-cover
                  rounded-lg
                "
              />

            ) : (

              <div
                className="
                  relative
                  w-20
                  h-20
                "
              >

                <Image
                  src={item.url}
                  alt={`Product thumbnail ${i + 1}`}
                  fill
                  sizes="80px"
                  loading="lazy"
                  className="
                    object-cover
                    rounded-lg
                  "
                />

              </div>

            )}

          </button>

        ))}

      </div>


      {/* ==========================
          Zoom
      ========================== */}

      {zoom && current.type !== "video" && (

        <div
          onClick={() => setZoom(false)}
          className="
            fixed
            inset-0
            bg-black/80
            z-50
            flex
            items-center
            justify-center
            p-5
            cursor-zoom-out
          "
        >

          <div
            className="
              relative
              w-[90vw]
              h-[90vh]
            "
            onClick={(event) => event.stopPropagation()}
          >

            <Image
              src={current.url}
              alt="Product image enlarged"
              fill
              sizes="90vw"
              className="
                object-contain
              "
            />

          </div>

        </div>

      )}

    </div>
  );
}