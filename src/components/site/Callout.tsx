import type { ReactNode } from "react";

type CalloutType = "info" | "note" | "warn" | "caution" | "error" | "danger";

const defaultTitles: Record<CalloutType, string> = {
  info: "说明",
  note: "说明",
  warn: "注意",
  caution: "注意",
  error: "警告",
  danger: "警告",
};

const variantMap: Record<CalloutType, "info" | "warn" | "error"> = {
  info: "info",
  note: "info",
  warn: "warn",
  caution: "warn",
  error: "error",
  danger: "error",
};

export function Callout({
  type = "info",
  title,
  children,
}: {
  type?: CalloutType;
  title?: string;
  children: ReactNode;
}) {
  const variant = variantMap[type];
  const heading = title ?? defaultTitles[type];

  return (
    <aside className="site-callout" data-callout={variant} role="note">
      <p className="site-callout-title">{heading}</p>
      <div className="site-callout-body">{children}</div>
    </aside>
  );
}
