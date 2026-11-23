import { readFile } from "node:fs/promises";

export const dynamic = "force-static";
export const dynamicParams = false;

// Keep image URLs stable in rendered documents and Markdown downloads.
const assets = [
  { name: "prs-welcome.svg", type: "image/svg+xml" },
  { name: "example-placeholder.png", type: "image/png" },
];

export function generateStaticParams() {
  return assets.map(({ name }) => ({ name }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const asset = assets.find((file) => file.name === name);
  if (!asset) return new Response(null, { status: 404 });

  return new Response(await readFile(`src/assets/${asset.name}`), {
    headers: { "Content-Type": asset.type },
  });
}
