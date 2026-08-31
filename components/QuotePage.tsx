"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import {
  QuoteItem,
  getQuote,
  removeFromQuote,
  updateQuantity,
} from "../services/quote.service";

import QuoteForm from "./QuoteForm";

export default function QuotePage() {
  const t = useTranslations("quotePage");

  const [items, setItems] = useState<QuoteItem[]>([]);

  function loadQuote() {
    setItems(getQuote());
  }

  useEffect(() => {
    loadQuote();

    window.addEventListener("quoteUpdated", loadQuote);

    return () => {
      window.removeEventListener("quoteUpdated", loadQuote);
    };
  }, []);

  const grandTotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const totalQty = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <main className="max-w-7xl mx-auto p-10">

      <h1 className="text-4xl font-bold mb-8">
        {t("title")}
      </h1>

      {items.length === 0 ? (
        <div className="text-center py-20">

          <h2 className="text-2xl font-bold">
            {t("empty")}
          </h2>

          <Link
            href="/products"
            className="inline-block mt-6 bg-black text-white px-6 py-3 rounded-lg"
          >
            {t("browseProducts")}
          </Link>

        </div>
      ) : (
        <>

          <div className="overflow-x-auto">

            <table className="w-full border border-gray-300">

              <thead className="bg-gray-100">

                <tr>
                  <th className="border p-3">{t("image")}</th>
                  <th className="border p-3">{t("model")}</th>
                  <th className="border p-3">{t("product")}</th>
                  <th className="border p-3">{t("unitPrice")}</th>
                  <th className="border p-3">{t("quantity")}</th>
                  <th className="border p-3">{t("lineTotal")}</th>
                  <th className="border p-3">{t("action")}</th>
                </tr>

              </thead>

              <tbody>

                {items.map((item) => (

                  <tr key={item.id}>

                    <td className="border p-2 text-center">

                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="w-20 h-20 object-cover rounded mx-auto"
                        />
                      ) : (
                        t("noImage")
                      )}

                    </td>

                    <td className="border p-3">
                      {item.model_number}
                    </td>

                    <td className="border p-3">

                      <div>

                        <div className="font-semibold">
                          {item.name}
                        </div>

                        <Link
                          href={`/products/${item.id}`}
                          className="text-blue-600 text-sm"
                        >
                          {t("viewProduct")}
                        </Link>

                      </div>

                    </td>

                    <td className="border p-3">
                      ${item.price.toFixed(2)}
                    </td>

                    <td className="border p-3">

                      <div className="flex items-center gap-2">

                        <button
                          className="border px-3 rounded"
                          onClick={() => {
                            if (item.quantity > 1) {
                              updateQuantity(
                                item.id,
                                item.quantity - 1
                              );
                            }
                          }}
                        >
                          -
                        </button>

                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            updateQuantity(
                              item.id,
                              Number(e.target.value)
                            )
                          }
                          className="border rounded w-20 text-center"
                        />

                        <button
                          className="border px-3 rounded"
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              item.quantity + 1
                            )
                          }
                        >
                          +
                        </button>

                      </div>

                    </td>

                    <td className="border p-3 font-bold">
                      ${(item.price * item.quantity).toFixed(2)}
                    </td>

                    <td className="border p-3">

                      <button
                        onClick={() => removeFromQuote(item.id)}
                        className="text-red-600 hover:underline"
                      >
                        {t("remove")}
                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

          <div className="mt-8 border rounded-xl p-6 bg-gray-50">

            <div className="flex justify-between py-2">
              <span>{t("totalProducts")}</span>
              <strong>{items.length}</strong>
            </div>

            <div className="flex justify-between py-2">
              <span>{t("totalQuantity")}</span>
              <strong>{totalQty}</strong>
            </div>

            <div className="flex justify-between py-2 text-2xl font-bold border-t mt-3 pt-3">
              <span>{t("grandTotal")}</span>
              <span>${grandTotal.toFixed(2)}</span>
            </div>

            <div className="mt-8">

              <Link
                href="/products"
                className="border px-6 py-3 rounded-lg"
              >
                {t("continueShopping")}
              </Link>

            </div>

          </div>

          <QuoteForm />

        </>
      )}

    </main>
  );
}