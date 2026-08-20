"use client";

import { useEffect } from "react";


export default function RecentlyViewedTracker({

  product

}:{

  product:any;

}){



  useEffect(()=>{


    if(!product) return;



    const oldProducts =

      JSON.parse(
        localStorage.getItem("recentlyViewed") || "[]"
      );





    const filtered =

      oldProducts.filter(
        (item:any)=>
          item.id !== product.id
      );





    const updated = [

      product,

      ...filtered

    ].slice(
      0,
      8
    );





    localStorage.setItem(

      "recentlyViewed",

      JSON.stringify(updated)

    );



  },[product]);





  return null;


}