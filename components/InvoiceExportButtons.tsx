"use client";

import { useState } from "react";
import {
  exportInvoiceExcel,
  exportInvoicePDF,
} from "../services/invoice-export.service";


export default function InvoiceExportButtons({
  invoiceId,
}: {
  invoiceId: number;
}) {


  const [loading, setLoading] = useState(false);



  async function handleExcel() {

    try {

      setLoading(true);

      await exportInvoiceExcel(invoiceId);

    } catch(error) {

      console.error(error);

      alert("Failed to export Excel");

    } finally {

      setLoading(false);

    }

  }





  async function handlePDF() {

    try {

      setLoading(true);

      await exportInvoicePDF(invoiceId);

    } catch(error) {

      console.error(error);

      alert("Failed to export PDF");

    } finally {

      setLoading(false);

    }

  }





  return (

    <div className="mt-8 flex gap-4">


      <button
        onClick={handleExcel}
        disabled={loading}
        className="bg-green-600 text-white px-6 py-3 rounded-lg"
      >

        📊 Export Excel

      </button>




      <button
        onClick={handlePDF}
        disabled={loading}
        className="bg-red-600 text-white px-6 py-3 rounded-lg"
      >

        🧾 Export PDF

      </button>



    </div>

  );

}