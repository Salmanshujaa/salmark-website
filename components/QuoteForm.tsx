"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

import { getQuote, clearQuote } from "../services/quote.service";
import { submitQuote } from "../services/quote-submit.service";


const PhoneInput = dynamic(
  () => import("react-phone-input-2"),
  {
    ssr: false,
  }
);



export default function QuoteForm() {


  const [customerName, setCustomerName] = useState("");

  const [companyName, setCompanyName] = useState("");

  const [whatsapp, setWhatsapp] = useState("");

  const [email, setEmail] = useState("");

  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);





  async function handleSubmit() {


    if (
      !customerName ||
      !whatsapp
    ) {

      alert(
        "Please fill all required fields."
      );

      return;

    }





    const quoteItems = getQuote();



    if (quoteItems.length === 0) {

      alert(
        "Your quote is empty."
      );

      return;

    }





    try {


      setLoading(true);




      await submitQuote(

        {

          customer_name: customerName,

          company_name: companyName,

          country: "",

          whatsapp,

          email,

          notes,

        },


        quoteItems.map((item) => ({

          product_id: item.id,

          quantity: item.quantity,

          price: item.price,

        }))

      );




      clearQuote();



      alert(
        "Request submitted successfully."
      );



      location.reload();



    } catch (error) {


      console.error(error);


      alert(
        "Failed to submit request."
      );



    } finally {


      setLoading(false);


    }


  }







  return (

    <div className="
      mt-10
      border
      rounded-xl
      p-6
    ">


      <h2 className="
        text-2xl
        font-bold
        mb-6
      ">

        Customer Information

      </h2>





      <div className="
        grid
        grid-cols-1
        md:grid-cols-2
        gap-4
      ">





        <input

          className="
          border
          rounded-lg
          p-3
          "

          placeholder="Full Name *"

          value={customerName}

          onChange={
            (e) =>
              setCustomerName(
                e.target.value
              )
          }

        />






        <input

          className="
          border
          rounded-lg
          p-3
          "

          placeholder="Company Name"

          value={companyName}

          onChange={
            (e) =>
              setCompanyName(
                e.target.value
              )
          }

        />







        <div className="
          md:col-span-2
        ">


          <label className="
            block
            mb-2
            font-medium
          ">

            WhatsApp Number *

          </label>



          <PhoneInput

            country={"sa"}

            value={whatsapp}

            onChange={
              (phone) =>
                setWhatsapp(phone)
            }


            inputClass="
              !w-full
              !h-12
              !text-base
            "


            containerClass="
              !w-full
            "


          />


        </div>









        <input

          className="
          border
          rounded-lg
          p-3
          md:col-span-2
          "

          placeholder="Email (Optional)"

          value={email}

          onChange={
            (e) =>
              setEmail(
                e.target.value
              )
          }

        />







        <textarea

          className="
          border
          rounded-lg
          p-3
          md:col-span-2
          "

          rows={4}

          placeholder="Notes"

          value={notes}

          onChange={
            (e) =>
              setNotes(
                e.target.value
              )
          }

        />




      </div>






      <button

        onClick={handleSubmit}

        disabled={loading}

        className="
        mt-8
        w-full
        bg-black
        text-white
        py-3
        rounded-lg
        "

      >

        {
          loading
          ?
          "Submitting..."
          :
          "Submit Request"
        }


      </button>





    </div>

  );

}