import type { defineCloudflareConfig } from "@opennextjs/cloudflare";

declare const config: ReturnType<typeof defineCloudflareConfig>;
export default config;
