"use client";

import { useState } from "react";
import { convertQuoteToOrder } from "../services/order.service";
import { useRouter } from "next/navigation";


export default function ConvertOrderButton({
  quoteId,
}: {
  quoteId: number;
}) {


  const router = useRouter();


  const [loading, setLoading] = useState(false);




  async function handleConvert() {


    if (loading) return;



    try {


      setLoading(true);



      const order = await convertQuoteToOrder(
        quoteId
      );



      alert(
        `Order #${order.id} created successfully`
      );



      router.push(
        `/admin/orders/${order.id}`
      );



    } catch (error:any) {


      console.error(error);



      if (
        error.message?.includes(
          "already"
        )
      ) {


        alert(
          "This quote was already converted to an order."
        );

        router.refresh();


      } else {


        alert(
          "Failed to convert quote"
        );


      }



    } finally {


      setLoading(false);


    }


  }







  return (


    <button

      onClick={handleConvert}

      disabled={loading}

      className="
        mt-8
        bg-black
        text-white
        px-8
        py-3
        rounded-lg
        disabled:opacity-50
      "

    >


      {
        loading

        ?

        "Converting..."

        :

        "Convert To Order"

      }



    </button>


  );

}