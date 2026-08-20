"use client";

import { useEffect, useState } from "react";


export default function FavoriteButton({
  productId,
}:{
  productId:number;
}){


  const [favorite,setFavorite] =
    useState(false);



  useEffect(()=>{


    const favorites:number[] =
      JSON.parse(
        localStorage.getItem("favorites") || "[]"
      );


    setFavorite(
      favorites.includes(productId)
    );


  },[productId]);





  function toggleFavorite(){


    let favorites:number[] =
      JSON.parse(
        localStorage.getItem("favorites") || "[]"
      );



    if(
      favorites.includes(productId)
    ){

      favorites =
        favorites.filter(
          id=>id !== productId
        );


      setFavorite(false);


    }else{


      favorites.push(productId);


      setFavorite(true);

    }



    localStorage.setItem(
      "favorites",
      JSON.stringify(favorites)
    );



    window.dispatchEvent(
      new Event("favoritesUpdated")
    );


  }





  return (

    <button

      onClick={toggleFavorite}

      className="
      border
      rounded-full
      px-5
      py-2
      hover:bg-gray-100
      transition
      "

    >

      {
        favorite
        ? "❤️ Added to Favorites"
        : "🤍 Add to Favorites"
      }


    </button>

  );

}