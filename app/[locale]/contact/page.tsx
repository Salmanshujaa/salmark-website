import { getTranslations } from "next-intl/server";

export default async function ContactPage() {
  const t = await getTranslations("contactPage");

  return (
    <main className="max-w-7xl mx-auto px-6 py-20">

      <h1 className="text-4xl font-bold mb-8">
        {t("title")}
      </h1>

      <div className="border rounded-xl p-8 max-w-xl">

        <p className="text-gray-600 mb-4">
          {t("description")}
        </p>

        <p className="font-semibold">
          {t("email")}:
        </p>

        <p className="text-gray-600 mb-6">
          info@salmark.com
        </p>

        <p className="font-semibold">
          {t("whatsapp")}:
        </p>

        <p className="text-gray-600">
          +86 19730318564
        </p>

      </div>

    </main>
  );
}