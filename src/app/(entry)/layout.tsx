import type { ReactNode } from "react";

import { defaultLocale, locales } from "@/config/site";

export default function EntryLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={locales[defaultLocale].lang}>
      <body>{children}</body>
    </html>
  );
}
