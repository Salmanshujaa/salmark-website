"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import QuoteButton from "./QuoteButton";
import FavoriteHeaderButton from "./FavoriteHeaderButton";

export default function Navbar() {
  const [search, setSearch] = useState("");

  const router = useRouter();

  // ============================================
  // Normal text search
  // ============================================

  function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    const value = search.trim();

    if (!value) {
      router.push("/products");
      return;
    }

    router.push(
      `/products?search=${encodeURIComponent(value)}`
    );
  }

  // ============================================
  // Image search
  // ============================================

  function handleImageSearch() {
    router.push("/visual-search");
  }

  return (
    <header
      className="
        sticky
        top-0
        z-50
        bg-white
        border-b
        shadow-sm
      "
    >
      <div
        className="
          max-w-7xl
          mx-auto
          px-6
          py-4
          flex
          items-center
          justify-between
          gap-6
        "
      >
        {/* ====================================== */}
        {/* Logo */}
        {/* ====================================== */}

        <Link
          href="/"
          className="
            text-3xl
            font-bold
            tracking-wide
          "
        >
          SALMARK
        </Link>

        {/* ====================================== */}
        {/* Navigation */}
        {/* ====================================== */}

        <nav
          className="
            hidden
            lg:flex
            items-center
            gap-7
            text-gray-700
            font-medium
          "
        >
          <Link
            href="/"
            className="
              hover:text-black
              transition
            "
          >
            Home
          </Link>

          <Link
            href="/products"
            className="
              hover:text-black
              transition
            "
          >
            Products
          </Link>

          <Link
            href="/categories"
            className="
              hover:text-black
              transition
            "
          >
            Categories
          </Link>

          <FavoriteHeaderButton />

          <Link
            href="/about"
            className="
              hover:text-black
              transition
            "
          >
            About
          </Link>

          <Link
            href="/contact"
            className="
              hover:text-black
              transition
            "
          >
            Contact
          </Link>
        </nav>

        {/* ====================================== */}
        {/* Search + Image Search + Quote */}
        {/* ====================================== */}

        <div
          className="
            flex
            items-center
            gap-3
          "
        >
          {/* Text Search */}

          <form
            onSubmit={handleSubmit}
            className="
              flex
              items-center
            "
          >
            <input
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search Model..."
              className="
                border
                rounded-full
                px-5
                py-2
                w-52
                outline-none
                focus:ring-2
                focus:ring-black
              "
            />
          </form>

          {/* Image Search */}

          <button
            type="button"
            onClick={handleImageSearch}
            title="Search by image"
            aria-label="Search by image"
            className="
              w-10
              h-10
              rounded-full
              border
              flex
              items-center
              justify-center
              text-lg
              hover:bg-gray-100
              transition
            "
          >
            📷
          </button>

          {/* Quote */}

          <QuoteButton />
        </div>
      </div>
    </header>
  );
}