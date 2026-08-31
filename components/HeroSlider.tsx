"use client";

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
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className="
        relative
        h-[500px]
        overflow-hidden
        rounded-3xl
      "
    >
      <img
        src={slides[current].image_url}
        alt="SALMARK"
        className="
          w-full
          h-full
          object-cover
          transition
          duration-700
        "
      />

      <div
        className="
          absolute
          inset-0
          bg-black/40
          flex
          items-center
          px-10
        "
      >
        <div className="text-white">
          <h2
            className="
              text-4xl
              md:text-5xl
              font-bold
            "
          >
            {slides[current].title}
          </h2>

          <p
            className="
              mt-5
              text-lg
              max-w-md
            "
          >
            {slides[current].text}
          </p>
        </div>
      </div>

      {/* Dots */}
      <div
        className="
          absolute
          bottom-6
          left-1/2
          -translate-x-1/2
          flex
          gap-3
        "
      >
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`
              w-3
              h-3
              rounded-full
              ${
                current === index
                  ? "bg-white"
                  : "bg-gray-400"
              }
            `}
          />
        ))}
      </div>
    </div>
  );
}