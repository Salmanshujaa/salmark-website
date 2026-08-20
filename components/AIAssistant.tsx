"use client";

import { useState } from "react";
import { generateDescription } from "../services/ai.service";

interface Props{

  product:{

    name:string;

    category:string;

    model_number:string;

    min_order:number;

  };

  onGenerated:(text:string)=>void;

}

export default function AIAssistant({

  product,

  onGenerated

}:Props){

  const [loading,setLoading] =
    useState(false);



  async function handleGenerate(){

    try{

      setLoading(true);

      const result =
        await generateDescription(product);

      onGenerated(
        result.description
      );

    }catch(error){

      console.error(error);

      alert(
        "Failed to generate description."
      );

    }finally{

      setLoading(false);

    }

  }



  return(

    <div
      className="
      border
      rounded-xl
      p-5
      bg-gray-50
      space-y-3
      "
    >

      <h3
        className="
        text-lg
        font-bold
        "
      >
        🤖 AI Assistant
      </h3>

      <button

        onClick={handleGenerate}

        disabled={loading}

        className="
        w-full
        bg-black
        text-white
        rounded-lg
        py-3
        hover:bg-gray-800
        disabled:opacity-50
        "

      >

        {

          loading

          ?

          "Generating..."

          :

          "✨ Generate Description"

        }

      </button>

    </div>

  );

}