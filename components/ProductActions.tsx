"use client";

export default function ProductActions({
  product,
}:{
  product:{
    name:string;
    model_number:string;
  };
}){


  async function shareProduct(){


    const url =
      window.location.href;



    if(
      navigator.share
    ){

      await navigator.share({

        title:
          product.name,

        text:
          `SALMARK Product - ${product.model_number}`,

        url

      });


    }else{


      await navigator.clipboard.writeText(url);


      alert(
        "Product link copied"
      );


    }

  }





  function whatsappProduct(){


    const url =
      window.location.href;



    const message =
`السلام عليكم،

أريد الاستفسار عن هذا المنتج:

${product.name}

Model:
${product.model_number}

الرابط:
${url}`;



    window.open(

      `https://wa.me/?text=${encodeURIComponent(message)}`,

      "_blank"

    );


  }






  return (

    <div
      className="
      mt-5
      flex
      gap-3
      flex-wrap
      "
    >


      <button

        onClick={shareProduct}

        className="
        border
        rounded-xl
        px-5
        py-3
        hover:bg-gray-100
        transition
        "

      >

        🔗 Share

      </button>






      <button

        onClick={whatsappProduct}

        className="
        bg-green-500
        text-white
        rounded-xl
        px-5
        py-3
        hover:bg-green-600
        transition
        "

      >

        💬 WhatsApp

      </button>



    </div>

  );


}