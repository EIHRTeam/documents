"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, ViewTransition, type ReactNode } from "react";

import { focusCurrentSection, initSectionNavigation } from "@/lib/section-navigation";

export function RouteTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  useEffect(initSectionNavigation, []);
  useLayoutEffect(focusCurrentSection, [pathname]);

  return (
    <ViewTransition name="nova-page">
      <div className="nova-shell">{children}</div>
    </ViewTransition>
  );
}
