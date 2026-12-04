import type { Config } from "../runtime/types";

export function logicalPath(path: string): string;
export function sourceId(path: string): string;
export function defaultPath(id: string): string;
export function localePrefix(config: Config, locale: string): string;
export function pageHref(config: Config, locale: string, path?: string): string;
export function publicPageHref(config: Config, locale: string, path?: string): string;
export function assetHref(config: Config, href: string): string;
export function markdownHref(config: Config, locale: string, path?: string): string;
export function containsPath(parent: string, child: string): boolean;
export function referenceParts(
  href: string,
  canonicalHref: string,
): { path: string; search: string; hash: string } | undefined;
