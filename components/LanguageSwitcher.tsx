"use client";

import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

export default function LanguageSwitcher() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentLocale =
    pathname.split("/")[1] === "ar"
      ? "ar"
      : "en";

  function changeLanguage() {
    const newLocale =
      currentLocale === "ar"
        ? "en"
        : "ar";

    const segments = pathname.split("/");

    segments[1] = newLocale;

    const queryString =
      searchParams.toString();

    const newPath =
      segments.join("/") +
      (queryString
        ? `?${queryString}`
        : "");

    router.push(newPath);
  }

  return (
    <button
      onClick={changeLanguage}
      className="
        shrink-0
        h-10
        min-w-10
        px-3
        rounded-full
        border
        bg-white
        text-sm
        font-semibold
        hover:bg-gray-100
        transition
      "
      aria-label="Change language"
    >
      {currentLocale === "ar"
        ? "EN"
        : "عربي"}
    </button>
  );
}