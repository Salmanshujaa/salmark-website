import Link from "next/link";
import { getHeroSlides } from "../../../services/website.service";


export default async function WebsitePage(){


  const slides =
    await getHeroSlides();



  return (

    <main className="max-w-6xl mx-auto p-10">


      <div className="
        flex
        justify-between
        items-center
        mb-8
      ">


        <div>

          <h1 className="text-3xl font-bold">
            Website Settings
          </h1>

          <p className="text-gray-500 mt-2">
            Manage homepage content
          </p>

        </div>



        <Link

          href="/admin/website/new"

          className="
          bg-black
          text-white
          px-5
          py-3
          rounded
          "

        >

          Add Slide

        </Link>


      </div>





      <section>


        <h2 className="
          text-xl
          font-bold
          mb-5
        ">

          Hero Slider

        </h2>





        <div className="
          grid
          md:grid-cols-3
          gap-6
        ">


        {
          slides.map((slide)=>(


            <div

              key={slide.id}

              className="
              border
              rounded-xl
              overflow-hidden
              "

            >


              <img

                src={slide.image_url}

                alt={slide.title}

                className="
                w-full
                h-48
                object-cover
                "

              />



              <div className="p-5">


                <h3 className="
                  font-bold
                  text-lg
                ">

                  {slide.title}

                </h3>



                <p className="
                  text-gray-500
                  mt-2
                ">

                  {slide.text}

                </p>



                <Link

                  href={`/admin/website/edit/${slide.id}`}

                  className="
                  inline-block
                  mt-4
                  text-blue-600
                  underline
                  "

                >

                  Edit

                </Link>


              </div>



            </div>


          ))
        }


        </div>


      </section>



    </main>

  );

}