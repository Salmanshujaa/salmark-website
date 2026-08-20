"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getQuote } from "../services/quote.service";

export default function QuoteButton() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    function updateCount() {
      setCount(getQuote().length);
    }

    updateCount();

    window.addEventListener("storage", updateCount);

    return () => {
      window.removeEventListener("storage", updateCount);
    };
  }, []);

  return (
    <Link
      href="/quote"
      className="font-medium hover:text-blue-600 transition"
    >
      🛒 Quote ({count})
    </Link>
  );
}