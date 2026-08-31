 
"use client";

import { useEffect, useState } from "react";

interface FavoriteButtonProps {
  productId: number;
}

export default function FavoriteButton({
  productId,
}: FavoriteButtonProps) {

  const [isFavorite, setIsFavorite] =
    useState(false);

  const [mounted, setMounted] =
    useState(false);


  // ====================================================
  // Load favorite state
  // ====================================================

  useEffect(() => {

    setMounted(true);

    try {

      const stored =
        localStorage.getItem("favorites");

      const favorites: number[] =
        stored
          ? JSON.parse(stored)
          : [];

      setIsFavorite(
        favorites.includes(productId)
      );

    } catch (error) {

      console.error(
        "FAVORITES LOAD ERROR:",
        error
      );

      setIsFavorite(false);

    }

  }, [productId]);


  // ====================================================
  // Toggle favorite
  // ====================================================

  function toggleFavorite() {

    try {

      const stored =
        localStorage.getItem("favorites");

      let favorites: number[] =
        stored
          ? JSON.parse(stored)
          : [];


      if (
        favorites.includes(productId)
      ) {

        favorites =
          favorites.filter(
            (id) =>
              id !== productId
          );

        setIsFavorite(false);

      } else {

        favorites = [
          ...favorites,
          productId,
        ];

        setIsFavorite(true);

      }


      localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
      );


      // Notify other components
      window.dispatchEvent(
        new Event("favoritesUpdated")
      );

    } catch (error) {

      console.error(
        "FAVORITES TOGGLE ERROR:",
        error
      );

    }

  }


  // ====================================================
  // Prevent hydration mismatch
  // ====================================================

  if (!mounted) {

    return (
      <button
        type="button"
        aria-label="Favorite"
        className="
          w-12
          h-12
          rounded-full
          border
          flex
          items-center
          justify-center
          text-xl
        "
      >
        ♡
      </button>
    );

  }


  return (

    <button
      type="button"
      onClick={toggleFavorite}
      aria-label={
        isFavorite
          ? "Remove from favorites"
          : "Add to favorites"
      }
      aria-pressed={isFavorite}
      className="
        w-12
        h-12
        rounded-full
        border
        flex
        items-center
        justify-center
        text-2xl
        transition
        hover:bg-gray-100
      "
    >

      {isFavorite
        ? "♥"
        : "♡"}

    </button>

  );

}
 
