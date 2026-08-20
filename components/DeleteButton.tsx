"use client";

import { deleteProduct } from "../app/admin/products/actions";

export default function DeleteButton({ id }: { id: number }) {
  function handleDelete() {
    const confirmed = confirm(
      "هل أنت متأكد من حذف هذا المنتج؟"
    );

    return confirmed;
  }

  return (
    <form
      action={deleteProduct.bind(null, id)}
      onSubmit={handleDelete}
      className="inline-block"
    >
      <button
        className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
      >
        Delete
      </button>
    </form>
  );
}