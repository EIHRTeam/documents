import type { XmlWikiFormat } from "@eihrteam/xml";
import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import json from "shiki/langs/json.mjs";
import xml from "shiki/langs/xml.mjs";
import darkPlus from "shiki/themes/dark-plus.mjs";

export async function highlightOutput(text: string, format: XmlWikiFormat) {
  const highlighter = await createHighlighterCore({
    langs: [format === "xml" ? xml : json],
    themes: [darkPlus],
    engine: createJavaScriptRegexEngine(),
  });
  try {
    return highlighter.codeToHtml(text, {
      lang: format === "xml" ? "xml" : "json",
      theme: "dark-plus",
      structure: "inline",
    });
  } finally {
    highlighter.dispose();
  }
}
