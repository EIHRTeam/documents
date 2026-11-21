import { createMDX } from "fumadocs-mdx/next";

const target = process.env.DOCS_BUILD_TARGET;

/** @type {import('next').NextConfig} */
const config = {
  ...(target === "spa" && { output: "export", distDir: "dist" }),
  ...(target === "ssr" && { output: "standalone" }),
  // The server can rewrite missing document URLs to the rendered 404.
  ...(target !== "spa" && { pageExtensions: ["ssr.ts", "tsx", "ts", "jsx", "js", "mdx", "md"] }),
  env: { DOCS_BUILD_TARGET: target ?? "dev" },
  trailingSlash: true,
  agentRules: false,
  images: { unoptimized: true },
  experimental: { globalNotFound: true },
};

export default createMDX({ index: false })(config);
