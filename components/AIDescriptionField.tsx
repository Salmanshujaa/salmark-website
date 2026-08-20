"use client";

import { useRef, useState } from "react";
import AIDescriptionButton from "./AIDescriptionButton";


export default function AIDescriptionField({
  product,
}:{
  product:any;
}){


const descriptionRef = useRef<HTMLTextAreaElement>(null);



return (

<div>


<div className="flex justify-between items-center mb-2">


<label className="font-semibold">
Description
</label>


<AIDescriptionButton

productName={product.name}

categoryName={product.category}

descriptionRef={descriptionRef}

/>


</div>



<textarea

ref={descriptionRef}

name="description"

defaultValue={
product.description || ""
}

rows={5}

className="
w-full
border
p-3
rounded
"

/>


</div>

);


}