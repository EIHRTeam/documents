import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";

import { within } from "./project.mjs";
import { nextBin, packageBin, runNode } from "./toolchain.mjs";

const types = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".xml": "application/xml",
  ".xsd": "application/xml",
  ".wasm": "application/wasm",
  ".woff2": "font/woff2",
};

async function fileStat(file) {
  try {
    const info = await stat(file);
    if (info.isFile()) return info;
  } catch (error) {
    if (!["ENOENT", "ENOTDIR"].includes(error.code)) throw error;
  }
}

async function previewStatic(output, host, port) {
  const { basePath, trailingSlash } = JSON.parse(
    await readFile(path.join(output, ".documents-preview.json"), "utf8"),
  );
  const server = createServer(async (request, response) => {
    if (!["GET", "HEAD"].includes(request.method)) {
      response.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    try {
      const url = new URL(request.url, "http://localhost");
      const pathname = decodeURIComponent(url.pathname);
      const inSite = !basePath || pathname === basePath || pathname.startsWith(basePath + "/");
      const relative = inSite ? pathname.slice(basePath.length) || "/" : undefined;
      if (basePath && relative === "/" && pathname.endsWith("/") !== trailingSlash) {
        response
          .writeHead(308, { Location: basePath + (trailingSlash ? "/" : "") + url.search })
          .end();
        return;
      }
      const requested =
        relative && !relative.includes("\\") && !relative.includes("\0")
          ? path.resolve(output, "." + relative)
          : undefined;
      let found;
      if (
        requested &&
        within(output, requested) &&
        requested !== path.join(output, ".documents-preview.json")
      ) {
        const page =
          relative === "/"
            ? path.join(output, "index.html")
            : trailingSlash
              ? path.join(requested, "index.html")
              : requested + ".html";
        for (const candidate of [requested, page]) {
          const info = await fileStat(candidate);
          if (info) {
            found = { path: candidate, info };
            break;
          }
        }
        if (found?.path === page && relative !== "/" && relative.endsWith("/") !== trailingSlash) {
          const redirect = trailingSlash ? url.pathname + "/" : url.pathname.replace(/\/$/, "");
          response.writeHead(308, { Location: redirect + url.search }).end();
          return;
        }
      }
      const status = found ? 200 : 404;
      const file = found?.path ?? path.join(output, "404.html");
      const info = found?.info ?? (await fileStat(file));
      if (!info) {
        response.writeHead(status, { "Content-Type": types[".txt"] }).end("Not found");
        return;
      }
      response.writeHead(status, {
        "Content-Type": types[path.extname(file)] ?? "application/octet-stream",
        "Content-Length": info.size,
      });
      if (request.method === "HEAD") response.end();
      else
        createReadStream(file)
          .on("error", () => response.destroy())
          .pipe(response);
    } catch (error) {
      if (!response.headersSent) response.writeHead(error instanceof URIError ? 400 : 500);
      response.end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, resolve);
  });
  console.log(`Preview: http://${host}:${port}${basePath}/`);
  const stop = () => server.close();
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
  await new Promise((resolve) => server.once("close", resolve));
  process.off("SIGINT", stop);
  process.off("SIGTERM", stop);
}

export async function preview(project, host, port) {
  const { output, target } = project;
  const artifact = target === "vercel" ? path.join(output, "BUILD_ID") : output;
  if (
    !(await stat(artifact).catch((error) => {
      if (error.code !== "ENOENT") throw error;
    }))
  )
    throw new Error(`No ${target} build at ${output}. Run docs build --target ${target} first.`);
  switch (target) {
    case "static":
      return previewStatic(output, host, port);
    case "node":
      return runNode(
        path.join(output, "server.cjs"),
        [],
        output,
        { HOSTNAME: host, PORT: String(port) },
        true,
      );
    case "vercel":
      return runNode(
        nextBin,
        ["start", "--hostname", host, "--port", String(port)],
        project.app,
        undefined,
        true,
      );
    case "cloudflare":
      return runNode(
        await packageBin("wrangler", "wrangler"),
        [
          "dev",
          "--config",
          "wrangler.jsonc",
          "--ip",
          host,
          "--port",
          String(port),
          "--inspector-port",
          "0",
          ...(process.env.DOCS_VERIFY_SSR === "1" ? ["--var", "DOCS_VERIFY_SSR:1"] : []),
        ],
        output,
        undefined,
        true,
      );
  }
}
