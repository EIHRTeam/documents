"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

import { useDocsLocale } from "../../runtime/locale";
import { routeStartEvent } from "../../runtime/navigation-progress";

function pageKey(url: URL) {
  return `${url.origin}${url.pathname.replace(/\/$/, "")}?${url.searchParams}`;
}

export function RouteProgress() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const { basePath } = useDocsLocale();
  const barRef = useRef<HTMLDivElement>(null);
  const finishRef = useRef<() => void>(null);

  useLayoutEffect(() => {
    const bar = barRef.current!;
    let currentPage = pageKey(new URL(location.href));
    let timeout: number;

    function reset() {
      window.clearTimeout(timeout);
      delete bar.dataset.state;
      bar.style.removeProperty("--route-progress-start");
    }

    function onAnimationEnd(event: AnimationEvent) {
      if (event.animationName === "route-progress-fade") reset();
    }

    function start(event: Event) {
      const href = (event as CustomEvent<string>).detail;
      // Next passes app-relative hrefs for links and absolute URLs for history traversal.
      const path = href.startsWith("/") && !href.startsWith("//") ? basePath + href : href;
      const destination = new URL(path, location.href);
      if (destination.origin !== location.origin || pageKey(destination) === currentPage) {
        if (bar.dataset.state === "loading") reset();
        return;
      }
      bar.dataset.state = "loading";
      window.clearTimeout(timeout);
      timeout = window.setTimeout(reset, 30_000);
    }

    finishRef.current = () => {
      currentPage = pageKey(new URL(location.href));
      if (bar.dataset.state !== "loading") return;
      window.clearTimeout(timeout);
      bar.style.setProperty("--route-progress-start", getComputedStyle(bar).transform);
      bar.dataset.state = "complete";
    };

    window.addEventListener(routeStartEvent, start);
    window.addEventListener("pageshow", reset);
    bar.addEventListener("animationend", onAnimationEnd);
    return () => {
      window.removeEventListener(routeStartEvent, start);
      window.removeEventListener("pageshow", reset);
      bar.removeEventListener("animationend", onAnimationEnd);
      finishRef.current = null;
      reset();
    };
  }, [basePath]);

  useLayoutEffect(() => {
    finishRef.current?.();
  }, [pathname, search]);

  return (
    <div className="route-progress-track" aria-hidden="true">
      <div ref={barRef} className="route-progress" />
    </div>
  );
}
