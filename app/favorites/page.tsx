import FavoriteProducts from "../../components/FavoriteProducts";


export default function FavoritesPage(){


  return (

    <main
      className="
      max-w-7xl
      mx-auto
      px-6
      py-12
      "
    >


      <h1
        className="
        text-4xl
        font-bold
        mb-10
        "
      >

        ❤️ Favorite Products

      </h1>



      <FavoriteProducts />


    </main>

  );


}