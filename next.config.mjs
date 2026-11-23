import { createMDX } from "fumadocs-mdx/next";

const target = process.env.DOCS_BUILD_TARGET;
const worker = target === "worker";

/** @type {import('next').NextConfig} */
const config = {
  ...(target === "spa" && { output: "export", distDir: "dist" }),
  ...((target === "ssr" || worker) && { output: "standalone" }),
  // The Node server can rewrite missing document URLs to the rendered 404.
  ...(target !== "spa" &&
    !worker && { pageExtensions: ["ssr.ts", "tsx", "ts", "jsx", "js", "mdx", "md"] }),
  ...(worker && {
    async headers() {
      return [{ source: "/", headers: [{ key: "Vary", value: "Accept-Language" }] }];
    },
  }),
  env: { DOCS_BUILD_TARGET: target ?? "dev" },
  reactCompiler: true,
  trailingSlash: true,
  agentRules: false,
  experimental: { globalNotFound: true },
};

export default createMDX({ index: false })(config);
