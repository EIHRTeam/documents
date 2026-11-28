import type { ConversionResult, XmlWikiFormat } from "@eihrteam/xml";

export type ConversionRequest = { from: XmlWikiFormat; source: string };
export type PlaygroundResult = ConversionResult & { highlightedHtml?: string };

export type ConversionResponse =
  | { ok: true; result: PlaygroundResult }
  | { ok: false; error: string };

export type ConversionWorkerRequest = ConversionRequest & { id: number };
export type ConversionWorkerResponse = { id: number; response: ConversionResponse };

export function targetFormat(from: XmlWikiFormat): XmlWikiFormat {
  return from === "xml" ? "wiki-json" : "xml";
}
