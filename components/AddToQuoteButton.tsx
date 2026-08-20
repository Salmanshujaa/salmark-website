"use client";

import { useState } from "react";
import { addToQuote } from "../services/quote.service";

interface Props {
  product: {
    id: number;
    model_number: string;
    name: string;
    price: number;
    image_url: string | null;
  };
}

export default function AddToQuoteButton({ product }: Props) {
  const [quantity, setQuantity] = useState(12);
  const [added, setAdded] = useState(false);

  function handleAdd() {
    addToQuote({
      id: product.id,
      model_number: product.model_number,
      name: product.name,
      price: product.price,
      image_url: product.image_url,
      quantity,
    });

    setAdded(true);

    setTimeout(() => {
      setAdded(false);
    }, 2000);
  }

  return (
    <div className="mt-8 space-y-4">

      <div>
        <label className="block mb-2 font-medium">
          Quantity
        </label>

        <input
          type="number"
          min={1}
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="border rounded-lg px-4 py-2 w-36"
        />
      </div>

      <button
        onClick={handleAdd}
        className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition"
      >
        Add to Quote
      </button>

      {added && (
        <p className="text-green-600 font-medium">
          ✓ Product added successfully.
        </p>
      )}
    </div>
  );
}