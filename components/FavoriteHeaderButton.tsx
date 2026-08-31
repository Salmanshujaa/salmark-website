"use client";

import { Link } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

export default function FavoriteButton() {
  const [count, setCount] = useState(0);

  const t = useTranslations("navbar");

  useEffect(() => {
    function updateFavorites() {
      const favorites = JSON.parse(
        localStorage.getItem("favorites") || "[]"
      );

      setCount(favorites.length);
    }

    updateFavorites();

    window.addEventListener(
      "favoritesUpdated",
      updateFavorites
    );

    return () => {
      window.removeEventListener(
        "favoritesUpdated",
        updateFavorites
      );
    };
  }, []);

  return (
    <Link
      href="/favorites"
      className="
        relative
        font-medium
        hover:text-red-600
        transition
      "
    >
      ❤️ {t("favorites")}

      {count > 0 && (
        <span
          className="
            absolute
            -top-3
            -right-4
            bg-red-600
            text-white
            text-xs
            w-5
            h-5
            rounded-full
            flex
            items-center
            justify-center
          "
        >
          {count}
        </span>
      )}
    </Link>
  );
}