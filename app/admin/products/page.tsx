import Link from "next/link";
import {
  getProducts,
  getCategories
} from "../../../services/product.service";
import AdminProductsTable from "../../../components/AdminProductsTable";


interface PageProps {

  searchParams: Promise<{

    search?: string;
    page?: string;
    category_id?: string;
    min_price?: string;
    max_price?: string;

  }>;

}




function Pagination({

  currentPage,
  totalPages,
  search,
  category_id,
  min_price,
  max_price

}:{

  currentPage:number;
  totalPages:number;
  search?:string;
  category_id?:string;
  min_price?:string;
  max_price?:string;

}) {



const createUrl = (page:number)=>{

const params = new URLSearchParams();


params.set(
  "page",
  String(page)
);


if(search)
params.set(
  "search",
  search
);


if(category_id)
params.set(
  "category_id",
  category_id
);


if(min_price)
params.set(
  "min_price",
  min_price
);


if(max_price)
params.set(
  "max_price",
  max_price
);



return `/admin/products?${params.toString()}`;

};




return (

<div className="flex flex-col gap-4 my-8">


<div className="flex justify-center items-center gap-2 flex-wrap">


{
currentPage > 1 &&

<Link

href={createUrl(currentPage-1)}

className="px-4 py-2 border rounded"

>

Previous

</Link>

}




{
Array.from(
{length:totalPages},
(_,i)=>i+1
)

.filter(page=>

page<=5 ||
page===totalPages ||
Math.abs(page-currentPage)<=1

)

.map((page,index,arr)=>(


<span key={page}>


{
index>0 &&
page-arr[index-1]>1 &&

<span className="px-2">
...
</span>

}



<Link

href={createUrl(page)}

className={`

px-4
py-2
border
rounded

${

page===currentPage
?
"bg-black text-white"
:
""

}

`}

>

{page}

</Link>



</span>


))

}



{
currentPage < totalPages &&


<Link

href={createUrl(currentPage+1)}

className="px-4 py-2 border rounded"

>

Next

</Link>


}



</div>





<form

action="/admin/products"

method="GET"

className="flex justify-center gap-2"

>


{
search &&
<input

type="hidden"

name="search"

value={search}

/>
}


{
category_id &&
<input

type="hidden"

name="category_id"

value={category_id}

/>
}



{
min_price &&
<input

type="hidden"

name="min_price"

value={min_price}

/>
}



{
max_price &&
<input

type="hidden"

name="max_price"

value={max_price}

/>
}




<input

type="number"

name="page"

min="1"

max={totalPages}

placeholder={`Go to page (1-${totalPages})`}

className="border rounded px-4 py-2 w-60"

/>



<button

type="submit"

className="bg-black text-white px-5 py-2 rounded"

>

Go

</button>



</form>


</div>


);


}







export default async function AdminProductsPage({

searchParams

}:PageProps){



const {

search,

page,

category_id,

min_price,

max_price

}=await searchParams;



const categories =
await getCategories();




const currentPage =
Number(page)||1;





const result =

await getProducts(

search,

currentPage,

50,

{

category_id:
category_id
?
Number(category_id)
:
undefined,


min_price:
min_price
?
Number(min_price)
:
undefined,


max_price:
max_price
?
Number(max_price)
:
undefined,
 


status: undefined


}

);





const products =
result.products;


const total =
result.total;


const totalPages =
Math.ceil(total/50);





return (

<main className="max-w-7xl mx-auto p-10">





<div className="flex justify-between items-center mb-8">


<div>

<h1 className="text-4xl font-bold">

Products

</h1>


<p className="text-gray-500 mt-1">

Total Products: {total}

</p>


</div>





<div className="flex gap-3">


<Link

href="/admin/products/import"

className="bg-green-600 text-white px-5 py-3 rounded"

>

Import Excel

</Link>




<Link

href="/admin/new"

className="bg-black text-white px-5 py-3 rounded"

>

+ Add Product

</Link>



</div>


</div>








<form

action="/admin/products"

method="GET"

className="mb-6 grid grid-cols-1 md:grid-cols-5 gap-3"

>



<input

name="search"

defaultValue={search || ""}

placeholder="Search..."

className="border rounded-lg p-3"

/>




<select

name="category_id"

defaultValue={category_id || ""}

className="border rounded-lg p-3"

>


<option value="">

All Categories

</option>



{

categories.map((cat:any)=>(

<option

key={cat.id}

value={cat.id}

>

{cat.name}

</option>


))

}



</select>




<input

type="number"

name="min_price"

defaultValue={min_price || ""}

placeholder="Min Price"

className="border rounded-lg p-3"

/>




<input

type="number"

name="max_price"

defaultValue={max_price || ""}

placeholder="Max Price"

className="border rounded-lg p-3"

/>


<div className="bg-red-500 text-white p-3">
TEST FILTER AREA
</div>


<button

type="submit"

className="bg-black text-white rounded-lg px-5 py-3"

>

Filter

</button>



</form>






{
totalPages > 1 &&

<Pagination

currentPage={currentPage}

totalPages={totalPages}

search={search}

category_id={category_id}

min_price={min_price}

max_price={max_price}

/>

}






<div className="overflow-x-auto border rounded-lg">


<AdminProductsTable

products={products}

/>


</div>






{
totalPages > 1 &&

<Pagination

currentPage={currentPage}

totalPages={totalPages}

search={search}

category_id={category_id}

min_price={min_price}

max_price={max_price}

/>

}



</main>

);


}