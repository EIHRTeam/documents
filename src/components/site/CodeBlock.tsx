"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";

import { Button } from "@/components/ui/button";

export function CodeBlock({
  copyLabel,
  copiedLabel,
  children,
  ...props
}: ComponentPropsWithoutRef<"pre"> & {
  copyLabel: string;
  copiedLabel: string;
}) {
  const pre = useRef<HTMLPreElement>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [copied, setCopied] = useState(false);

  useEffect(() => () => clearTimeout(timeout.current), []);

  async function copy() {
    const code = pre.current?.querySelector("code")?.textContent;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      clearTimeout(timeout.current);
      timeout.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="site-code">
      <pre {...props} ref={pre}>
        {children}
      </pre>
      <Button
        variant="outline"
        size="icon"
        className="site-code-copy"
        type="button"
        title={copied ? copiedLabel : copyLabel}
        aria-label={copied ? copiedLabel : copyLabel}
        onClick={copy}
      >
        {copied ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
      </Button>
    </div>
  );
}
