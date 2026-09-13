"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface Slide {
  id: number;
  image_url: string;
  title: string;
  text: string;
}

interface Props {
  slides: Slide[];
}

export default function HeroSlider({ slides }: Props) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) {
      return;
    }

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) {
    return null;
  }

  const activeSlide = slides[current];

  return (
    <div className="relative h-[500px] overflow-hidden rounded-3xl">
      <Image
        src={activeSlide.image_url}
        alt={activeSlide.title || "SALMARK"}
        fill
        priority={current === 0}
        sizes="100vw"
        className="object-cover transition duration-700"
      />

      <div className="absolute inset-0 flex items-center bg-black/40 px-10">
        <div className="text-white">
          <h2 className="text-4xl font-bold md:text-5xl">
            {activeSlide.title}
          </h2>

          <p className="mt-5 max-w-md text-lg">
            {activeSlide.text}
          </p>
        </div>
      </div>

      {slides.length > 1 && (
        <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-3">
          {slides.map((slide, index) => (
            <button
              key={slide.id || index}
              type="button"
              onClick={() => setCurrent(index)}
              aria-label={`Show slide ${index + 1}`}
              aria-current={current === index}
              className={`h-3 w-3 rounded-full ${
                current === index
                  ? "bg-white"
                  : "bg-gray-400"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}