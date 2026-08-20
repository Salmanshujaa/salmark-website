"use client";

import { useState } from "react";
import { updateOrderStatus } from "../services/order-update.service";
import { useRouter } from "next/navigation";


export default function OrderStatusButton({
  orderId,
  currentStatus,
}: {
  orderId: number;
  currentStatus: string;
}) {


  const router = useRouter();

  const [loading, setLoading] = useState(false);



  const statuses = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "completed",
    "cancelled",
  ];



  async function changeStatus(status: string) {


    try {

      setLoading(true);


      await updateOrderStatus(
        orderId,
        status
      );


      router.refresh();


    } catch(error) {

      console.error(error);

      alert(
        "Failed to update status"
      );

    } finally {

      setLoading(false);

    }

  }




  return (

    <div className="mt-8 border rounded-xl p-5">


      <h3 className="font-bold mb-4">
        Update Order Status
      </h3>



      <div className="flex flex-wrap gap-3">


        {statuses.map((status)=>(


          <button
            key={status}
            disabled={loading || status === currentStatus}
            onClick={() => changeStatus(status)}
            className={`
              px-4
              py-2
              rounded-lg
              ${
                status === currentStatus
                ? "bg-gray-300 cursor-not-allowed"
                : "bg-black text-white"
              }
            `}
          >

            {status}

          </button>


        ))}


      </div>


    </div>

  );

}