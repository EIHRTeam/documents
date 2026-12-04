import { logicalPath, pageHref, referenceParts, sourceId } from "./paths.mjs";

export function createReferences(config, manifest) {
  const documents = manifest.routes.filter((entry) => entry.kind === "page");
  const routes = new Map(
    manifest.routes.map((route) => [
      logicalPath(pageHref(config, route.locale, route.path)),
      route,
    ]),
  );
  const byLocale = new Map(
    manifest.routes.map((route) => [route.locale + ":" + route.path, route]),
  );
  const byId = new Map(documents.map((route) => [route.locale + ":" + route.id, route]));
  const assets = new Set(manifest.assets);
  const { basePath } = config.site;

  return function resolve(href, current) {
    const rootRelative = href.startsWith("/");
    const unprefixed =
      basePath && href.startsWith(basePath + "/") ? href.slice(basePath.length) : href;
    const fileLink = /\.mdx?(?:[?#]|$)/i.test(href);
    const context = fileLink
      ? "/" + current.id.split("/").map(encodeURIComponent).join("/")
      : pageHref(config, current.locale, current.path);
    const uri = referenceParts(unprefixed, context);
    if (!uri) return;
    const { path, hash, search } = uri;
    const explicit = routes.get(path);
    const local = byLocale.get(current.locale + ":" + path);
    let route;
    if (fileLink) {
      const decoded = decodeURIComponent(path.slice(1));
      const [first, ...rest] = decoded.split("/");
      route = byId.get(current.locale + ":" + sourceId(decoded));
      if (!route && Object.hasOwn(config.i18n.locales, first))
        route = byId.get(first + ":" + sourceId(rest.join("/")));
    } else {
      route =
        explicit &&
        (!rootRelative || explicit.locale !== config.i18n.defaultLocale || explicit === local)
          ? explicit
          : (local ?? explicit);
    }
    if (route) {
      const canonical =
        route.kind === "page" ? route : byLocale.get(route.locale + ":" + route.destination);
      return {
        kind: "page",
        route: canonical,
        href: pageHref(config, route.locale, route.path) + search + hash,
        hash,
      };
    }
    if (assets.has(path) || (path === "/favicon.svg" && !config.site.favicon))
      return { kind: "asset", href: basePath + path + search + hash };
    if (path === "/search-index.json" && config.features.search)
      return { kind: "asset", href: basePath + path + search + hash };
    if (path.startsWith("/markdown/") && config.features.markdownExport) {
      const document = documents.find((item) => {
        const stem = pageHref(config, item.locale, item.path).replace(/\/$/, "");
        return path === `/markdown${stem}/index.txt`;
      });
      if (document) return { kind: "asset", href: basePath + path + search + hash };
    }
    return { kind: "missing", path };
  };
}
