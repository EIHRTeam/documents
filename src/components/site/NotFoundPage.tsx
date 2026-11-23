import { labels } from "@/config/messages";
import { defaultLocale } from "@/config/site";

import { SiteFrame } from "./SiteFrame";

export function NotFoundPage() {
  return (
    <SiteFrame locale={defaultLocale}>
      <main className="site-home">
        <div className="site-home-inner">
          <div className="site-hero">
            <div className="flex flex-col gap-4">
              <h1 id="_top" tabIndex={-1}>
                404
              </h1>
              <p>{labels[defaultLocale].notFound}</p>
            </div>
          </div>
        </div>
      </main>
    </SiteFrame>
  );
}
