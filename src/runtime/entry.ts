import { publicPageHref } from "../routing/paths.mjs";
import { acceptLanguages, localeCookie, preferredLocale } from "./locale-detection";
import type { Config } from "./types";

export function localeRedirectProps(config: Config) {
  const { defaultLocale, localeDetection, locales } = config.i18n;
  const options = Object.entries(locales).map(([locale, { lang, aliases }]) => ({
    locale,
    lang,
    aliases,
  }));
  const destinations = Object.fromEntries(
    options.map(({ locale }) => [locale, publicPageHref(config, locale)]),
  );
  return { options, defaultLocale, destinations, detect: localeDetection };
}

export function redirectRoot(config: Config, request: Request) {
  const { options, defaultLocale, destinations, detect } = localeRedirectProps(config);
  const saved = request.headers
    .get("cookie")
    ?.split(/;\s*/)
    .find((cookie) => cookie.startsWith(localeCookie + "="))
    ?.split("=")[1];
  const locale = !detect
    ? defaultLocale
    : saved && Object.hasOwn(destinations, saved)
      ? saved
      : preferredLocale(
          acceptLanguages(request.headers.get("accept-language")),
          options,
          defaultLocale,
        );
  const href = destinations[locale] + new URL(request.url).search;
  return new Response(null, {
    status: 307,
    headers: {
      Location: href,
      Vary: "Accept-Language, Cookie",
      "Cache-Control": "private, no-store",
    },
  });
}
