"use client";

import { useState } from "react";


interface Media {
  id:number;
  type:string;
  url:string;
}



export default function ProductGallery({
  media,
}:{
  media:Media[];
}){


  const [index,setIndex] = useState(0);

  const [zoom,setZoom] = useState(false);



  if(!media || media.length===0){

    return (
      <div className="h-[550px] bg-gray-200 rounded-2xl flex items-center justify-center">
        No Image
      </div>
    );

  }



  const current = media[index];



  function next(){

    setIndex(
      (index + 1) % media.length
    );

  }



  function previous(){

    setIndex(
      (index - 1 + media.length) % media.length
    );

  }





  return (

    <div>


      {/* Main Media */}

      <div
        className="
        relative
        bg-[#f8f5ef]
        rounded-3xl
        p-8
        "
      >


        <button
          onClick={previous}
          className="
          absolute
          left-4
          top-1/2
          bg-black
          text-white
          rounded-full
          w-10
          h-10
          "
        >
          ‹
        </button>





        {
          current.type==="video" ? (

            <video
              src={current.url}
              controls
              className="
              w-full
              h-[550px]
              object-contain
              rounded-2xl
              "
            />

          ):(


            <img
              src={current.url}
              onClick={()=>setZoom(true)}
              className="
              w-full
              h-[550px]
              object-cover
              rounded-2xl
              cursor-zoom-in
              "
            />

          )
        }






        <button
          onClick={next}
          className="
          absolute
          right-4
          top-1/2
          bg-black
          text-white
          rounded-full
          w-10
          h-10
          "
        >
          ›
        </button>



      </div>







      {/* Thumbnails */}


      <div
        className="
        flex
        gap-3
        mt-5
        overflow-x-auto
        "
      >


        {
          media.map(
            (item,i)=>(


              <button
                key={item.id}
                onClick={()=>setIndex(i)}
                className={`
                border
                rounded-xl
                p-1
                ${
                  i===index
                  ?"border-black"
                  :""
                }
                `}
              >


                {
                  item.type==="video" ? (

                    <video
                      src={item.url}
                      className="
                      w-20
                      h-20
                      object-cover
                      rounded-lg
                      "
                    />

                  ):(


                    <img
                      src={item.url}
                      className="
                      w-20
                      h-20
                      object-cover
                      rounded-lg
                      "
                    />

                  )
                }


              </button>


            )
          )
        }


      </div>








      {/* Zoom */}

      {
        zoom && (

          <div
            onClick={()=>setZoom(false)}
            className="
            fixed
            inset-0
            bg-black/80
            z-50
            flex
            items-center
            justify-center
            "
          >


            <img
              src={current.url}
              className="
              max-h-[90vh]
              max-w-[90vw]
              object-contain
              "
            />


          </div>

        )
      }



    </div>

  );


}