import Link from "next/link";


interface Product {

  id: number;
  model_number: string;
  name: string;
  category: string;
  price: number;
  image_url: string | null;
  min_order: number;

}



export default function ProductCard({
  product,
}: {
  product: Product;
}) {


  return (

    <div
      className="
        bg-white
        border
        rounded-2xl
        overflow-hidden
        hover:shadow-xl
        transition
        group
      "
    >



      {/* Image */}

      <Link
        href={`/products/${product.id}`}
      >


        <div
          className="
            relative
            h-60
            overflow-hidden
          "
        >


          {product.image_url ? (

            <img
              src={product.image_url}
              alt={product.name}
              className="
                w-full
                h-full
                object-cover
                group-hover:scale-105
                transition
                duration-300
              "
            />

          ) : (

            <div
              className="
                w-full
                h-full
                bg-gray-100
                flex
                items-center
                justify-center
                text-gray-400
              "
            >
              No Image
            </div>

          )}



        </div>


      </Link>







      {/* Content */}


      <div
        className="
          p-5
        "
      >




        <p
          className="
            text-xs
            text-gray-500
            uppercase
            tracking-wide
          "
        >
          {product.category}
        </p>





        <h2
          className="
            text-lg
            font-bold
            mt-2
          "
        >
          {product.name}
        </h2>






        <div
          className="
            mt-3
            flex
            justify-between
            items-center
          "
        >


          <span
            className="
              text-sm
              bg-gray-100
              px-3
              py-1
              rounded-full
            "
          >
            Model: {product.model_number}
          </span>


        </div>







        <div
          className="
            mt-4
          "
        >


          <p
            className="
              text-sm
              text-gray-500
            "
          >
            Wholesale Price
          </p>



          <p
            className="
              text-2xl
              font-bold
            "
          >
            ${product.price}
          </p>



        </div>






        <p
          className="
            mt-3
            text-sm
            text-gray-600
          "
        >
          MOQ:
          <span className="font-semibold">
            {" "}
            {product.min_order} pcs
          </span>
        </p>







        <div
          className="
            mt-5
            flex
            gap-3
          "
        >



          <Link
            href={`/products/${product.id}`}
            className="
              flex-1
              text-center
              border
              rounded-lg
              py-2
              font-medium
              hover:bg-gray-100
              transition
            "
          >
            View
          </Link>





          <Link
            href={`/products/${product.id}`}
            className="
              flex-1
              text-center
              bg-black
              text-white
              rounded-lg
              py-2
              font-medium
              hover:bg-gray-800
              transition
            "
          >
            Quote
          </Link>



        </div>



      </div>




    </div>

  );

}