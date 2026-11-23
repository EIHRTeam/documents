import { readFile } from "node:fs/promises";

export const dynamic = "force-static";

export async function GET() {
  return new Response(await readFile("src/assets/favicon.svg", "utf8"), {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8" },
  });
}
