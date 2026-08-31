import { getTranslations } from "next-intl/server";

export default async function AboutPage() {
  const t = await getTranslations("aboutPage");

  return (
    <main className="max-w-7xl mx-auto px-6 py-20">

      <h1 className="text-4xl font-bold mb-6">
        {t("title")}
      </h1>

      <p className="text-gray-600 text-lg leading-8 max-w-3xl">
        {t("description")}
      </p>

      <div className="grid md:grid-cols-3 gap-6 mt-12">

        <div className="border rounded-xl p-6">

          <h2 className="font-bold text-xl mb-3">
            {t("designsTitle")}
          </h2>

          <p className="text-gray-500">
            {t("designsDescription")}
          </p>

        </div>

        <div className="border rounded-xl p-6">

          <h2 className="font-bold text-xl mb-3">
            {t("factoryTitle")}
          </h2>

          <p className="text-gray-500">
            {t("factoryDescription")}
          </p>

        </div>

        <div className="border rounded-xl p-6">

          <h2 className="font-bold text-xl mb-3">
            {t("shippingTitle")}
          </h2>

          <p className="text-gray-500">
            {t("shippingDescription")}
          </p>

        </div>

      </div>

    </main>
  );
}