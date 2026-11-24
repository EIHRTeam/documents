import { convert } from "@eihrteam/xml";

import { targetFormat, type ConversionRequest, type ConversionResponse } from "./conversion";

async function convertInput({ from, source }: ConversionRequest): Promise<ConversionResponse> {
  try {
    const to = targetFormat(from);
    const result = convert(source, { from, to });
    const highlightedHtml = await import("./highlight-output")
      .then(({ highlightOutput }) => highlightOutput(result.text, to))
      .catch(() => undefined);
    return { ok: true, result: { ...result, highlightedHtml } };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

self.addEventListener("message", ({ data }: MessageEvent<ConversionRequest>) => {
  void convertInput(data).then((response) => self.postMessage(response));
});
