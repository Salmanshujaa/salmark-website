import { notFound } from "next/navigation";

import {
  getProductById,
  getSimilarProducts
} from "../../../services/product.service";

import AddToQuoteButton from "../../../components/AddToQuoteButton";
import ProductGallery from "../../../components/ProductGallery";
import FavoriteButton from "../../../components/FavoriteButton";
import ProductActions from "../../../components/ProductActions";
import SimilarProducts from "../../../components/SimilarProducts";

import RecentlyViewedTracker from "../../../components/RecentlyViewedTracker";

interface Props {

  params: Promise<{
    id:string;
  }>;

}




export default async function ProductDetailsPage({

  params,

}:Props){



  const { id } = await params;



  const product =
    await getProductById(
      Number(id)
    );




  if(!product){

    notFound();

  }
<RecentlyViewedTracker

 product={{

  id:product.id,

  name:product.name,

  model_number:product.model_number,

  price:product.price,

  image_url:product.image_url

 }}

 />




  const similarProducts =
    await getSimilarProducts(

      Number(id),

      product.category

    );








  const media = [


    {

      id:0,

      type:"image",

      url:product.image_url,

      is_cover:true

    },


    ...(product.product_media || [])


  ].filter(

    (item:any)=>item.url

  );








  return (

    <main

      className="
      max-w-7xl
      mx-auto
      px-6
      py-12
      "

    >





      <div

        className="
        grid
        grid-cols-1
        lg:grid-cols-2
        gap-14
        items-start
        "

      >





        {/* Gallery */}


        <ProductGallery

          media={media}

        />









        {/* Information */}


        <div>






          <p className="text-sm text-gray-500 uppercase tracking-widest">

            {product.category}

          </p>








          <h1 className="text-4xl font-bold mt-4">

            {product.name}

          </h1>









          <div className="mt-5 inline-block bg-gray-100 rounded-full px-5 py-2 text-sm">


            Model:


            <span className="font-semibold">


              {" "}

              {product.model_number}


            </span>


          </div>









          {/* Favorite */}


          <div className="mt-5">


            <FavoriteButton

              productId={
                product.id
              }

            />


          </div>







          {/* Share + WhatsApp */}


          <ProductActions


            product={{


              name:

                product.name,


              model_number:

                product.model_number


            }}


          />











          <div className="mt-8 border-y py-6">


            <p className="text-gray-500">

              Wholesale Price

            </p>



            <p className="text-4xl font-bold mt-1">

              ${product.price}

            </p>


          </div>









          <div className="mt-6 grid grid-cols-2 gap-5">



            <div className="border rounded-xl p-4">


              <p className="text-gray-500 text-sm">

                Minimum Order

              </p>



              <p className="font-bold text-xl">

                {product.min_order} pcs

              </p>


            </div>







            <div className="border rounded-xl p-4">


              <p className="text-gray-500 text-sm">

                Supply

              </p>



              <p className="font-bold text-xl">

                Factory

              </p>


            </div>


          </div>









          {
            product.description && (


              <div className="mt-8">


                <h2 className="text-xl font-semibold mb-3">

                  Description

                </h2>



                <p className="text-gray-600 whitespace-pre-line">

                  {product.description}

                </p>


              </div>


            )
          }









          {
            product.product_attributes?.length > 0 && (


              <div className="mt-8">


                <h2 className="text-xl font-semibold mb-4">

                  Specifications

                </h2>





                <div className="border rounded-xl overflow-hidden">


                  {

                    product.product_attributes.map(

                      (item:any)=>(


                        <div

                          key={item.id}

                          className="
                          flex
                          justify-between
                          border-b
                          last:border-b-0
                          px-5
                          py-3
                          "

                        >


                          <span className="text-gray-500">

                            {item.attribute_name}

                          </span>




                          <span className="font-semibold">

                            {item.attribute_value}

                          </span>


                        </div>


                      )

                    )

                  }


                </div>


              </div>


            )
          }









          {
            product.product_variants?.length > 0 && (


              <div className="mt-8">


                <h2 className="text-xl font-semibold mb-4">

                  Available Colors & Models

                </h2>





                <div className="grid grid-cols-1 gap-3">


                  {

                    product.product_variants.map(

                      (variant:any)=>(


                        <div

                          key={variant.id}

                          className="
                          border
                          rounded-xl
                          p-4
                          flex
                          items-center
                          justify-between
                          "

                        >



                          <div>


                            <p className="font-semibold text-lg">

                              🎨 {variant.color}

                            </p>



                            {
                              variant.model_number && (


                                <p className="text-sm text-gray-500 mt-1">

                                  Model:
                                  {" "}
                                  {variant.model_number}

                                </p>


                              )
                            }


                          </div>





                          {
                            variant.image_url && (


                              <img

                                src={variant.image_url}

                                alt={variant.color}

                                className="
                                w-20
                                h-20
                                object-cover
                                rounded-lg
                                border
                                "

                              />


                            )
                          }



                        </div>


                      )

                    )

                  }


                </div>


              </div>


            )
          }









          <div className="mt-10">


            <AddToQuoteButton


              product={{


                id:product.id,


                model_number:

                  product.model_number,


                name:

                  product.name,


                price:

                  product.price,


                image_url:

                  product.image_url,


              }}


            />


          </div>






        </div>





      </div>








      {/* Similar Products */}


      <SimilarProducts

        products={similarProducts}

      />





    </main>


  );


}