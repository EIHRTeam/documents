import type { Metadata } from "next";

import { NotFoundPage } from "@/components/site/NotFoundPage";
import { RouteTransition } from "@/components/site/RouteTransition";
import { defaultLocale, locales } from "@/config/site";

import "@/styles/global.css";
import "@/styles/page-transitions.css";

export const metadata: Metadata = {
  title: `404 | ${locales[defaultLocale].title}`,
  icons: "/favicon.svg",
};

export default function GlobalNotFound() {
  return (
    <html lang={locales[defaultLocale].lang} data-theme="dark">
      <body>
        <RouteTransition>
          <NotFoundPage />
        </RouteTransition>
      </body>
    </html>
  );
}
