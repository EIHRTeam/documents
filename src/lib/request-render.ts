import { randomUUID } from "node:crypto";
import { connection } from "next/server";

export async function getRequestRenderProbe() {
  if (["node", "cloudflare", "vercel"].includes(process.env.DOCUMENTS_TARGET ?? "")) {
    await connection();
    if (process.env.DOCS_VERIFY_SSR === "1") return randomUUID();
  }
}
