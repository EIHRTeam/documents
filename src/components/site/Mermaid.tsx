"use client";

import type { RenderResult } from "mermaid";
import { useEffect, useState } from "react";

const strokeColor = "#888888";
let renderer: Promise<(typeof import("mermaid"))["default"]> | undefined;
let nextDiagramId = 0;

function loadMermaid() {
  // Keep Mermaid and its layout engines out of the server bundle.
  if (typeof window !== "undefined") {
    // Load the side effect that adds transition() to D3 selections used by Mermaid's tooltips.
    return (renderer ??= Promise.all([import("d3-transition"), import("mermaid")])
      .then(([, { default: mermaid }]) => {
        mermaid.initialize({
          startOnLoad: false,
          theme: "dark",
          look: "classic",
          themeVariables: {
            nodeBorder: strokeColor,
            clusterBorder: strokeColor,
            lineColor: strokeColor,
            arrowheadColor: strokeColor,
            useGradient: false,
            dropShadow: "none",
          },
          fontFamily: "inherit",
          securityLevel: "strict",
          suppressErrorRendering: true,
        });
        return mermaid;
      })
      .catch((error) => {
        renderer = undefined;
        throw error;
      }));
  }

  throw new Error("Mermaid rendering requires a browser.");
}

export function Mermaid({ chart }: { chart: string }) {
  const [result, setResult] = useState<{ chart: string; diagram: RenderResult }>();

  useEffect(() => {
    let cancelled = false;

    async function render() {
      try {
        const mermaid = await loadMermaid();
        if (cancelled) return;

        const diagram = await mermaid.render(`docs-mermaid-${++nextDiagramId}`, chart);
        if (!cancelled) setResult({ chart, diagram });
      } catch {
        // The source remains readable when rendering fails.
      }
    }

    void render();
    return () => {
      cancelled = true;
    };
  }, [chart]);

  const diagram = result?.chart === chart ? result.diagram : undefined;
  if (!diagram) {
    return (
      <pre className="overflow-x-auto bg-muted p-4 text-sm">
        <code>{chart}</code>
      </pre>
    );
  }

  return (
    <div
      className="overflow-x-auto [&_svg]:mx-auto"
      ref={(container) => {
        if (container) diagram.bindFunctions?.(container);
      }}
      dangerouslySetInnerHTML={{ __html: diagram.svg }}
    />
  );
}
