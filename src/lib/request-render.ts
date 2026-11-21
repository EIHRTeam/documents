import { randomUUID } from "node:crypto";
import { connection } from "next/server";

export async function getRequestRenderProbe() {
  if (process.env.DOCS_BUILD_TARGET === "ssr") {
    await connection();
    if (process.env.DOCS_VERIFY_SSR === "1") return randomUUID();
  }
}
