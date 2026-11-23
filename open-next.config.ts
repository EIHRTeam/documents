import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default {
  ...defineCloudflareConfig({
    // Serve prerendered routes that read repository files at build time.
    incrementalCache: staticAssetsIncrementalCache,
    enableCacheInterception: true,
  }),
  // OpenNext reads the standalone output directly from .next.
  buildCommand: "pnpm exec next build",
};
