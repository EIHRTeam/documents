import { randomUUID } from "node:crypto";
import { connection } from "next/server";

export async function getRequestRenderProbe() {
  if (process.env.DOCS_BUILD_TARGET === "ssr" || process.env.DOCS_BUILD_TARGET === "worker") {
    await connection();
    if (process.env.DOCS_VERIFY_SSR === "1") return randomUUID();
  }
}
