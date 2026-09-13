"use client";

import Image from "next/image";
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
    <main className="mx-auto max-w-7xl p-10">
      <h1 className="mb-8 text-4xl font-bold">
        {t("title")}
      </h1>

      {items.length === 0 ? (
        <div className="py-20 text-center">
          <h2 className="text-2xl font-bold">
            {t("empty")}
          </h2>

          <Link
            href="/products"
            className="mt-6 inline-block rounded-lg bg-black px-6 py-3 text-white"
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
                        <div className="relative mx-auto h-20 w-20">
                          <Image
                            src={item.image_url}
                            alt={item.name}
                            fill
                            sizes="80px"
                            loading="lazy"
                            className="rounded object-cover"
                          />
                        </div>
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
                          className="text-sm text-blue-600"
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
                          type="button"
                          className="rounded border px-3"
                          onClick={() => {
                            if (item.quantity > 1) {
                              updateQuantity(
                                item.id,
                                item.quantity - 1
                              );
                              loadQuote();
                            }
                          }}
                        >
                          -
                        </button>

                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) => {
                            const quantity = Math.max(
                              1,
                              Number(e.target.value) || 1
                            );

                            updateQuantity(item.id, quantity);
                            loadQuote();
                          }}
                          className="w-20 rounded border text-center"
                        />

                        <button
                          type="button"
                          className="rounded border px-3"
                          onClick={() => {
                            updateQuantity(
                              item.id,
                              item.quantity + 1
                            );
                            loadQuote();
                          }}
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
                        type="button"
                        onClick={() => {
                          removeFromQuote(item.id);
                          loadQuote();
                        }}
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

          <div className="mt-8 rounded-xl border bg-gray-50 p-6">
            <div className="flex justify-between py-2">
              <span>{t("totalProducts")}</span>
              <strong>{items.length}</strong>
            </div>

            <div className="flex justify-between py-2">
              <span>{t("totalQuantity")}</span>
              <strong>{totalQty}</strong>
            </div>

            <div className="mt-3 flex justify-between border-t pt-3 text-2xl font-bold">
              <span>{t("grandTotal")}</span>
              <span>${grandTotal.toFixed(2)}</span>
            </div>

            <div className="mt-8">
              <Link
                href="/products"
                className="rounded-lg border px-6 py-3"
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