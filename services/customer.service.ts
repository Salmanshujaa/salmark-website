import { supabase } from "../lib/supabase";


export async function getCustomers() {

  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .order("created_at", {
      ascending: false,
    });


  if (error) {
    throw error;
  }


  return data;

}




export async function createCustomer(customer:any) {

  const { data, error } = await supabase
    .from("customers")
    .insert(customer)
    .select()
    .single();


  if (error) {
    throw error;
  }


  return data;

}




export async function findCustomerByEmail(
  email:string
) {


  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .eq("email", email)
    .maybeSingle();


  if (error) {
    throw error;
  }


  return data;

}