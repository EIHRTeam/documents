"use client";

import { MenuIcon, XIcon } from "lucide-react";
import { type MouseEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";

const sidebarId = "docs-sidebar";

export function closeSidebar() {
  const sidebar = document.getElementById(sidebarId);
  if (sidebar?.matches(":popover-open")) sidebar.hidePopover();
}

export function MobileMenuToggle({ label }: { label: string }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      popoverTarget={sidebarId}
      aria-label={label}
      className="site-menu-toggle"
    >
      <MenuIcon data-menu-closed aria-hidden="true" />
      <XIcon data-menu-open aria-hidden="true" />
    </Button>
  );
}

function closeOnLink(event: MouseEvent) {
  if (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    event.target instanceof Element &&
    event.target.closest("a[href]")
  )
    closeSidebar();
}

export function MobileSidebar({ children, label }: { children: ReactNode; label: string }) {
  return (
    <nav
      id={sidebarId}
      popover="auto"
      className="site-sidebar"
      aria-label={label}
      onClick={closeOnLink}
    >
      {children}
    </nav>
  );
}
