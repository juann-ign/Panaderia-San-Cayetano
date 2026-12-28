import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  ...(process.env.SC_STATIC_PREVIEW === "1"
    ? {
        output: "export" as const,
        trailingSlash: true,
        images: { unoptimized: true },
        env: { NEXT_PUBLIC_MENU_THUMBS: "/menu/thumbs/" },
      }
    : {
        async redirects() {
          return [{ source: "/", destination: "/en", permanent: false }];
        },
      }),
};
export default config;
