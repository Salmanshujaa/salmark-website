"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";

import QuoteButton from "./QuoteButton";
import FavoriteHeaderButton from "./FavoriteHeaderButton";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Navbar() {
  const [search, setSearch] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  const router = useRouter();

  const t = useTranslations("navbar");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const value = search.trim();

    if (!value) {
      router.push("/products");

      setMobileMenuOpen(false);

      return;
    }

    router.push(
      `/products?search=${encodeURIComponent(value)}`
    );

    setMobileMenuOpen(false);
  }

  function handleImageSearch() {
    router.push("/visual-search");

    setMobileMenuOpen(false);
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <header
      className="
        sticky
        top-0
        z-50
        bg-white/95
        backdrop-blur
        border-b
        shadow-sm
      "
    >
      <div
        className="
          w-full
          px-4
          md:px-6
          lg:px-8
          h-[76px]
          flex
          items-center
          gap-5
        "
      >
        {/* Logo */}

        <Link
          href="/"
          onClick={closeMobileMenu}
          className="
            shrink-0
            text-xl
            sm:text-2xl
            xl:text-3xl
            font-bold
            tracking-wide
            text-[#B88A44]
            whitespace-nowrap
          "
        >
          SALMARK
        </Link>

        {/* Desktop Menu */}

        <nav
          className="
            hidden
            xl:flex
            items-center
            gap-5
            xl:gap-7
            text-gray-700
            font-medium
            whitespace-nowrap
          "
        >
          <Link
            href="/"
            className="hover:text-[#B88A44] transition"
          >
            {t("home")}
          </Link>

          <Link
            href="/products"
            className="hover:text-[#B88A44] transition"
          >
            {t("products")}
          </Link>

          <Link
            href="/categories"
            className="hover:text-[#B88A44] transition"
          >
            {t("categories")}
          </Link>

          <Link
            href="/about"
            className="hover:text-[#B88A44] transition"
          >
            {t("about")}
          </Link>

          <Link
            href="/contact"
            className="hover:text-[#B88A44] transition"
          >
            {t("contact")}
          </Link>
        </nav>

        {/* Desktop / Tablet Right Side */}

        <div
          className="
            ms-auto
            hidden
            md:flex
            items-center
            gap-2
            xl:gap-3
            min-w-0
            whitespace-nowrap
          "
        >
          {/* Search */}

          <form
            onSubmit={handleSubmit}
            className="hidden lg:block"
          >
            <input
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder={t("search")}
              className="
                border
                rounded-full
                px-4
                py-2
                w-40
                xl:w-52
                outline-none
                transition
                focus:ring-2
                focus:ring-[#B88A44]
              "
            />
          </form>

          {/* Image Search */}

          <button
            onClick={handleImageSearch}
            aria-label={t("searchImage")}
            className="
              shrink-0
              w-10
              h-10
              rounded-full
              border
              flex
              items-center
              justify-center
              hover:bg-gray-100
              transition
            "
          >
            📷
          </button>

          {/* Favorites */}

          <div className="shrink-0">
            <FavoriteHeaderButton />
          </div>

          {/* Quote */}

          <div className="shrink-0">
            <QuoteButton />
          </div>

          {/* Language */}

          <div className="shrink-0">
            <LanguageSwitcher />
          </div>
        </div>

        {/* Mobile Actions */}

        <div
          className="
            ms-auto
            flex
            md:hidden
            items-center
            gap-2
          "
        >
          <Link
            href="/favorites"
            aria-label={t("favorites")}
            className="
              w-9
              h-9
              rounded-full
              border
              flex
              items-center
              justify-center
              text-base
              hover:bg-gray-100
              transition
            "
          >
            ❤️
          </Link>

          <Link
            href="/quote"
            aria-label={t("quoteButton")}
            className="
              w-9
              h-9
              rounded-full
              border
              flex
              items-center
              justify-center
              text-base
              hover:bg-gray-100
              transition
            "
          >
            🧾
          </Link>

          <div className="shrink-0">
            <LanguageSwitcher />
          </div>

          <button
            onClick={() =>
              setMobileMenuOpen(!mobileMenuOpen)
            }
            aria-label="Menu"
            className="
              w-10
              h-10
              rounded-lg
              border
              flex
              items-center
              justify-center
              text-xl
              hover:bg-gray-100
              transition
            "
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}

      {mobileMenuOpen && (
        <div
          className="
            md:hidden
            absolute
            top-full
            inset-x-0
            bg-white
            border-b
            shadow-xl
          "
        >
          <div className="p-5">

            {/* Search */}

            <form
              onSubmit={handleSubmit}
              className="flex gap-2 mb-5"
            >
              <input
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder={t("search")}
                className="
                  flex-1
                  min-w-0
                  border
                  rounded-xl
                  px-4
                  py-3
                  outline-none
                  focus:ring-2
                  focus:ring-[#B88A44]
                "
              />

              <button
                type="submit"
                className="
                  px-4
                  rounded-xl
                  bg-black
                  text-white
                  font-medium
                "
              >
                🔍
              </button>
            </form>

            {/* Image Search */}

            <button
              onClick={handleImageSearch}
              className="
                w-full
                flex
                items-center
                justify-center
                gap-2
                border
                rounded-xl
                py-3
                mb-5
                font-medium
                hover:bg-gray-50
                transition
              "
            >
              📷
              {t("searchImage")}
            </button>

            {/* Mobile Navigation */}

            <nav
              className="
                flex
                flex-col
                border-t
              "
            >
              <Link
                href="/"
                onClick={closeMobileMenu}
                className="
                  py-4
                  border-b
                  font-medium
                  hover:text-[#B88A44]
                  transition
                "
              >
                {t("home")}
              </Link>

              <Link
                href="/products"
                onClick={closeMobileMenu}
                className="
                  py-4
                  border-b
                  font-medium
                  hover:text-[#B88A44]
                  transition
                "
              >
                {t("products")}
              </Link>

              <Link
                href="/categories"
                onClick={closeMobileMenu}
                className="
                  py-4
                  border-b
                  font-medium
                  hover:text-[#B88A44]
                  transition
                "
              >
                {t("categories")}
              </Link>

              <Link
                href="/about"
                onClick={closeMobileMenu}
                className="
                  py-4
                  border-b
                  font-medium
                  hover:text-[#B88A44]
                  transition
                "
              >
                {t("about")}
              </Link>

              <Link
                href="/contact"
                onClick={closeMobileMenu}
                className="
                  py-4
                  border-b
                  font-medium
                  hover:text-[#B88A44]
                  transition
                "
              >
                {t("contact")}
              </Link>

              <Link
                href="/favorites"
                onClick={closeMobileMenu}
                className="
                  py-4
                  border-b
                  font-medium
                  hover:text-[#B88A44]
                  transition
                "
              >
                ❤️ {t("favorites")}
              </Link>

              <Link
                href="/quote"
                onClick={closeMobileMenu}
                className="
                  py-4
                  font-medium
                  hover:text-[#B88A44]
                  transition
                "
              >
                🧾 {t("quoteButton")}
              </Link>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}