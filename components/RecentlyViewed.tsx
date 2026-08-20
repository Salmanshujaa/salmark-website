"use client";

import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";



export default function RecentlyViewed(){


const [products,setProducts] =
useState<any[]>([]);




useEffect(()=>{


const data =

JSON.parse(

localStorage.getItem(
"recentlyViewed"
) || "[]"

);



setProducts(data);



},[]);






if(products.length===0){

return null;

}





return (

<section

className="
max-w-7xl
mx-auto
px-6
py-16
"

>


<h2

className="
text-3xl
font-bold
mb-8
"

>

👀 Recently Viewed

</h2>





<div

className="
grid
grid-cols-1
sm:grid-cols-2
lg:grid-cols-4
gap-6
"

>


{

products.map(

(product)=>(


<ProductCard

key={product.id}

product={product}

/>


)

)

}



</div>



</section>


);


}