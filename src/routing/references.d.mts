import type { Config, Manifest, PageRoute } from "../runtime/types";

export function createReferences(
  config: Config,
  manifest: Manifest,
): (
  href: string,
  current: PageRoute,
) =>
  | { kind: "page"; route: PageRoute; href: string; hash: string }
  | { kind: "asset"; href: string }
  | { kind: "missing"; path: string }
  | undefined;
