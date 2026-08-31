import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { getWebsiteContent } from "../services/content.service";

export default async function Footer() {

  const content =
    await getWebsiteContent("footer");

  const t =
    await getTranslations("footer");


  return (

    <footer className="border-t mt-12 md:mt-20 bg-white">

      <div
        className="
          max-w-7xl
          mx-auto
          px-4
          sm:px-6
          lg:px-8
          py-8
          md:py-10
        "
      >


        <div
          className="
            grid
            grid-cols-1
            md:grid-cols-3
            gap-8
            md:gap-12
          "
        >


          {/* Company */}

          <div>

            <h2
              className="
                text-xl
                md:text-2xl
                font-bold
                text-[#B88A44]
              "
            >
              SALMARK
            </h2>


            <p
              className="
                text-gray-600
                mt-3
                text-sm
                md:text-base
                leading-7
                max-w-md
              "
            >
              {
                content?.content ||
                t("description")
              }
            </p>

          </div>



          {/* Links */}

          <div>

            <h3
              className="
                font-semibold
                text-base
                md:text-lg
                mb-4
              "
            >
              {t("quickLinks")}
            </h3>


            <ul
              className="
                grid
                grid-cols-2
                md:grid-cols-1
                gap-x-4
                gap-y-1
                text-gray-600
              "
            >

              <li>

                <Link
                  href="/"
                  className="
                    inline-flex
                    py-2
                    hover:text-[#B88A44]
                    transition
                  "
                >
                  {t("home")}
                </Link>

              </li>


              <li>

                <Link
                  href="/products"
                  className="
                    inline-flex
                    py-2
                    hover:text-[#B88A44]
                    transition
                  "
                >
                  {t("products")}
                </Link>

              </li>


              <li>

                <Link
                  href="/categories"
                  className="
                    inline-flex
                    py-2
                    hover:text-[#B88A44]
                    transition
                  "
                >
                  {t("categories")}
                </Link>

              </li>


              <li>

                <Link
                  href="/about"
                  className="
                    inline-flex
                    py-2
                    hover:text-[#B88A44]
                    transition
                  "
                >
                  {t("about")}
                </Link>

              </li>


              <li>

                <Link
                  href="/contact"
                  className="
                    inline-flex
                    py-2
                    hover:text-[#B88A44]
                    transition
                  "
                >
                  {t("contactLink")}
                </Link>

              </li>

            </ul>

          </div>



          {/* Contact */}

          <div>

            <h3
              className="
                font-semibold
                text-base
                md:text-lg
                mb-4
              "
            >
              {t("contact")}
            </h3>


            <div
              className="
                text-gray-600
                text-sm
                md:text-base
                space-y-2
              "
            >

              <p className="font-medium text-gray-800">

                {t("email")}:

              </p>


              <a
                href="mailto:info@salmark.com"
                className="
                  inline-block
                  hover:text-[#B88A44]
                  transition
                "
              >
                info@salmark.com
              </a>

            </div>

          </div>


        </div>



        {/* Bottom */}

        <div
          className="
            border-t
            mt-8
            pt-5
            text-center
            text-gray-500
            text-xs
            sm:text-sm
          "
        >

          {t("copyright")}

        </div>


      </div>

    </footer>

  );

}