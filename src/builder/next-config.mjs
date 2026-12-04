import path from "node:path";
import { fileURLToPath } from "node:url";
import { createMDX } from "fumadocs-mdx/next";

export function createNextConfig({
  target,
  workspace,
  basePath = "",
  trailingSlash = true,
  redirects = [],
  localeDetection = false,
}) {
  return createMDX({ index: false, configPath: "source.config.mjs" })({
    ...(target === "static" && { output: "export" }),
    ...(["node", "cloudflare"].includes(target) && { output: "standalone" }),
    ...(target !== "static" && redirects.length > 0 && { redirects: () => redirects }),
    ...(target !== "static" &&
      localeDetection && {
        headers: () => [
          { source: "/", headers: [{ key: "Vary", value: "Accept-Language, Cookie" }] },
        ],
      }),
    basePath,
    trailingSlash,
    outputFileTracingRoot: workspace,
    turbopack: {
      root: workspace,
      resolveAlias: {
        "fumadocs-core/server": path
          .relative(process.cwd(), fileURLToPath(import.meta.resolve("fumadocs-core/server")))
          .split(path.sep)
          .join("/"),
      },
    },
    instrumentationClientInject: ["@eihrteam/documents/internal/navigation-progress"],
    transpilePackages: ["@eihrteam/documents"],
    experimental: { globalNotFound: true },
    images: { unoptimized: true },
    reactCompiler: true,
    agentRules: false,
    env: { DOCUMENTS_TARGET: target },
  });
}
