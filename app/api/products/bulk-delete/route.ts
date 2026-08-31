import { NextResponse } from "next/server";
import { supabase } from "../../../../lib/supabase";


export async function DELETE(
request:Request
){


try{


const {
ids
}=await request.json();



if(!ids || ids.length===0){

return NextResponse.json(
{
error:"No ids"
},
{
status:400
}
);

}



const {
error
}=await supabase

.from("products")

.delete()

.in(
"id",
ids
);



if(error){

throw error;

}



return NextResponse.json({
success:true
});



}catch(error:any){


return NextResponse.json(
{
error:error.message
},
{
status:500
}
);


}


}