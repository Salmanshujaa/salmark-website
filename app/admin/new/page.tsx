import { getCategories } from "../../../services/category.service";
import NewProductForm from "./NewProductForm";


export default async function NewProductPage() {


  const categories =
    await getCategories();



  return (

    <NewProductForm
      categories={categories}
    />

  );

}