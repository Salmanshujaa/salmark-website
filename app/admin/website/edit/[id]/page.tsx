"use client";

import { useEffect, useState } from "react";

import {
  supabase
} from "../../../../../lib/supabase";


interface Props {

  params: Promise<{
    id:string;
  }>;

}



export default function EditWebsiteSlidePage({
  params
}:Props){


  const [id,setId] =
    useState("");

  const [title,setTitle] =
    useState("");

  const [text,setText] =
    useState("");

  const [imageUrl,setImageUrl] =
    useState("");

  const [file,setFile] =
    useState<File|null>(null);

  const [loading,setLoading] =
    useState(false);





  useEffect(()=>{


    async function load(){


      const {
        id
      } = await params;


      setId(id);



      const {
        data,
        error
      } =
      await supabase
        .from("website_slides")
        .select("*")
        .eq(
          "id",
          id
        )
        .single();



      if(error){

        console.log(error);

        return;

      }



      setTitle(
        data.title
      );


      setText(
        data.text || ""
      );


      setImageUrl(
        data.image_url || ""
      );


    }


    load();


  },[params]);






  async function uploadImage(
    file:File
  ){


    const fileName =
      `${Date.now()}-${file.name}`;



    const {
      error
    } =
    await supabase.storage
      .from("website-images")
      .upload(
        fileName,
        file
      );



    if(error)
      throw error;



    const {
      data
    } =
    supabase.storage
      .from("website-images")
      .getPublicUrl(
        fileName
      );



    return data.publicUrl;

  }








  async function save(){


    try{


      setLoading(true);



      let finalImage =
        imageUrl;



      if(file){

        finalImage =
          await uploadImage(file);

      }





      await supabase
        .from("website_slides")
        .update({

          title,

          text,

          image_url:
            finalImage

        })
        .eq(
          "id",
          id
        );



      alert(
        "Updated successfully"
      );



    }
    catch(error){

      console.log(error);

      alert(
        "Update failed"
      );

    }
    finally{

      setLoading(false);

    }


  }







return (

<main className="p-10 max-w-xl">


<h1 className="
text-3xl
font-bold
mb-8
">

Edit Hero Slide

</h1>




<div className="space-y-5">



<div>

<label>
Title
</label>

<input

className="
border
p-3
w-full
rounded
"

value={title}

onChange={
e=>setTitle(e.target.value)
}

/>

</div>





<div>

<label>
Description
</label>


<textarea

className="
border
p-3
w-full
rounded
"

value={text}

onChange={
e=>setText(e.target.value)
}

/>

</div>






{
imageUrl &&

<img

src={imageUrl}

className="
w-full
h-60
object-cover
rounded
"

/>

}






<input

type="file"

accept="image/*"

onChange={
e=>
setFile(
e.target.files?.[0] || null
)
}

/>







<button

onClick={save}

disabled={loading}

className="
bg-black
text-white
px-6
py-3
rounded
"

>

{
loading
?
"Saving..."
:
"Save Changes"
}


</button>




</div>



</main>


);


}