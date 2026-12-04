export function logicalPath(path) {
  const segments = path
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(decodeURIComponent(segment)));
  return "/" + segments.join("/");
}

export function sourceId(path) {
  return path.replace(/^\.\//, "").replace(/\.mdx?$/, "");
}

export function defaultPath(id) {
  return (
    "/" +
    id
      .split("/")
      .filter((part, index, parts) => part !== "index" || index !== parts.length - 1)
      .map(encodeURIComponent)
      .join("/")
  );
}

export function localePrefix(config, locale) {
  const { defaultLocale, prefixStrategy } = config.i18n;
  return prefixStrategy === "always" ||
    (prefixStrategy === "except-default" && locale !== defaultLocale)
    ? `/${locale}`
    : "";
}

export function pageHref(config, locale, path = "/") {
  const href = localePrefix(config, locale) + (path === "/" ? "" : path);
  return href ? href + (config.routing.trailingSlash ? "/" : "") : "/";
}

export function publicPageHref(config, locale, path) {
  const href = pageHref(config, locale, path);
  const base = config.site.basePath;
  return base && href === "/" && !config.routing.trailingSlash ? base : base + href;
}

export function assetHref(config, href) {
  return href.startsWith("/") && !href.startsWith("//") ? config.site.basePath + href : href;
}

export function markdownHref(config, locale, path = "/") {
  const stem = pageHref(config, locale, path).replace(/\/$/, "");
  return `/markdown${stem}/index.txt`;
}

export function containsPath(parent, child) {
  return parent === "/" || child === parent || child.startsWith(parent + "/");
}

export function referenceParts(href, canonicalHref) {
  if (!href || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) return;
  try {
    const url = new URL(href, "https://documents.invalid" + canonicalHref);
    return { path: logicalPath(url.pathname), search: url.search, hash: url.hash };
  } catch {
    return undefined;
  }
}
