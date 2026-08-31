"use client";

import { Link } from "../i18n/navigation";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { getQuote } from "../services/quote.service";

export default function QuoteButton() {
  const [count, setCount] = useState(0);

  const t = useTranslations("navbar");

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
      🛒 {t("quoteButton")} ({count})
    </Link>
  );
}