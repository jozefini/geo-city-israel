import type { NextConfig } from "next";

const config: NextConfig = {
  // The tool is one static page: "/" serves public/index.html.
  async rewrites() {
    return [{ source: "/", destination: "/index.html" }];
  },
};

export default config;
