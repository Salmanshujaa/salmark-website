"use client";

import { useState } from "react";
import { createInvoiceFromOrder } from "../services/invoice.service";
import { useRouter } from "next/navigation";


export default function GenerateInvoiceButton({
  orderId,
}: {
  orderId: number;
}) {


  const router = useRouter();

  const [loading, setLoading] = useState(false);



  async function generateInvoice() {

    try {

      setLoading(true);


      const invoice = await createInvoiceFromOrder(orderId);


      alert(
        `Invoice ${invoice.invoice_number} created successfully`
      );


      router.refresh();


    } catch(error) {

      console.error(error);

      alert(
        "Failed to create invoice"
      );


    } finally {

      setLoading(false);

    }

  }





  return (

    <button
      onClick={generateInvoice}
      disabled={loading}
      className="mt-6 bg-black text-white px-8 py-3 rounded-lg"
    >

      {
        loading
        ? "Generating..."
        : "Generate Invoice"
      }

    </button>

  );

}