"use client";

import { ChevronRightIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface SidebarGroupProps {
  label: string;
  initialOpen: boolean;
  storageKey: string;
  badge?: ReactNode;
  children: ReactNode;
}

export function SidebarGroup({
  label,
  initialOpen,
  storageKey,
  badge,
  children,
}: SidebarGroupProps) {
  const [open, setOpen] = useState(initialOpen);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved !== null) setOpen(saved === "open");
    } catch {
      // The current page still supports toggling when storage is unavailable.
    }
  }, [storageKey]);

  function changeOpen(next: boolean) {
    setOpen(next);
    try {
      sessionStorage.setItem(storageKey, next ? "open" : "closed");
    } catch {
      // Storage is only for carrying the state to the next page.
    }
  }

  return (
    <Collapsible open={open} onOpenChange={changeOpen}>
      <CollapsibleTrigger
        render={
          <Button
            variant="sidebar"
            className="group w-full justify-start text-start whitespace-normal"
          />
        }
      >
        <ChevronRightIcon
          data-icon="inline-start"
          className="transition-transform group-aria-expanded:rotate-90"
          aria-hidden="true"
        />
        <span className="min-w-0 wrap-anywhere">{label}</span>
        {badge}
      </CollapsibleTrigger>
      <CollapsibleContent>{children}</CollapsibleContent>
    </Collapsible>
  );
}
