import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";


const withNextIntl =
  createNextIntlPlugin("./i18n.ts");



const nextConfig: NextConfig = {

  experimental: {

    serverActions: {

      bodySizeLimit: "500mb",

    },

  },


  logging: {

    fetches: {

      fullUrl: true,

    },

  },


};



console.log("NEXT CONFIG LOADED");


export default withNextIntl(nextConfig);