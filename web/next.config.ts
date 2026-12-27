import type { NextConfig } from "next";
const config: NextConfig = {
  async redirects() {
    return [{ source: "/", destination: "/en", permanent: false }];
  },
  devIndicators: false,
};
export default config;
