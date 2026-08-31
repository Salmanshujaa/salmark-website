"use client";

import Link from "next/link";
import { useState } from "react";
import DeleteButton from "./DeleteButton";


export default function AdminProductsTable({
  products,
}: {
  products:any[];
}) {


  const [selectedIds,setSelectedIds] = useState<number[]>([]);
  const [loading,setLoading] = useState(false);


const toggleActive = async(
  id:number,
  current:boolean
)=>{


  try{


    const res =
      await fetch(
        "/api/products/toggle-active",
        {
          method:"PATCH",
          headers:{
            "Content-Type":"application/json"
          },
          body:JSON.stringify({
  id,
  status:!current
})
        }
      );


    if(!res.ok)
      throw new Error();



    window.location.reload();



  }catch(error){

    alert("Update failed");

  }


};




  const toggleSelect = (id:number)=>{

    setSelectedIds(prev =>
      prev.includes(id)
      ? prev.filter(item=>item !== id)
      : [...prev,id]
    );

  };


  const toggleAll = ()=>{

    if(selectedIds.length === products.length){

      setSelectedIds([]);

    }else{

      setSelectedIds(
        products.map(product=>product.id)
      );

    }

  };



  const deleteSelected = async()=>{


    if(selectedIds.length === 0)
      return;


    const confirmDelete =
      confirm(
        `Delete ${selectedIds.length} products?`
      );


    if(!confirmDelete)
      return;



    try{


      setLoading(true);


      const res =
        await fetch(
          "/api/products/bulk-delete",
          {
            method:"DELETE",
            headers:{
              "Content-Type":"application/json"
            },
            body:JSON.stringify({
              ids:selectedIds
            })
          }
        );



      if(!res.ok)
        throw new Error();



      window.location.reload();



    }catch(error){

      alert("Delete failed");

    }
    finally{

      setLoading(false);

    }

  };



return (

<>

<div className="flex justify-between items-center mb-4">


<div>

{selectedIds.length > 0 &&
(
<p>
{selectedIds.length} selected
</p>
)

}

</div>


<button

onClick={deleteSelected}

disabled={
selectedIds.length===0 || loading
}

className="
bg-red-600
text-white
px-5
py-2
rounded
disabled:bg-gray-400
"

>

{
loading
?
"Deleting..."
:
"Delete Selected"
}


</button>


</div>



<table className="w-full">


<thead className="bg-gray-100">


<tr>

<th className="p-3 border">


<input

type="checkbox"

checked={
selectedIds.length === products.length &&
products.length>0
}

onChange={toggleAll}

/>


</th>


<th className="p-3 border">
Image
</th>


<th className="p-3 border">
Model
</th>


<th className="p-3 border">
Name
</th>


<th className="p-3 border">
Category
</th>


<th className="p-3 border">
Price
</th>

<th className="p-3 border">
Status
</th>


<th className="p-3 border">
Actions
</th>


</tr>


</thead>



<tbody>


{
products.map(product=>(


<tr
key={product.id}
className="hover:bg-gray-50"
>


<td className="border p-3">

<input

type="checkbox"

checked={
selectedIds.includes(product.id)
}

onChange={()=>
toggleSelect(product.id)
}

/>

</td>



<td className="border p-3">

{
product.image_url ?

<img

src={product.image_url}

className="w-16 h-16 object-cover rounded"

alt={product.name}

/>

:

"No Image"

}

</td>




<td className="border p-3">
{product.model_number}
</td>



<td className="border p-3">
{product.name}
</td>



<td className="border p-3">
{product.category}
</td>

<td className="border p-3">

{
product.status
?
<span className="text-green-600 font-semibold">
Active
</span>
:
<span className="text-red-600 font-semibold">
Inactive
</span>
}

</td> 


<td className="border p-3">
${product.price}
</td>

<td className="border p-3">

<button

onClick={()=> 
  toggleActive(
    product.id,
    product.status
  )
}

className={`
px-3
py-1
rounded
text-white
${
product.status
?
"bg-green-600"
:
"bg-red-600"
}
`}

>

{
product.status
?
"Active"
:
"Disabled"
}

</button>


</td>

<td className="border p-3">


<div className="flex gap-2">


<Link

href={`/admin/edit/${product.id}`}

className="
bg-blue-500
text-white
px-3
py-1
rounded
"

>

Edit

</Link>


<DeleteButton id={product.id}/>


</div>


</td>



</tr>


))
}


</tbody>


</table>


</>

);


}