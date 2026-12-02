import { editor } from "monaco-editor/editor/editor.api";
import { jsonDefaults } from "monaco-editor/languages/features/json/register";
import { useEffect, useEffectEvent, useRef } from "react";

// Register editor services before standalone Monaco initializes its service collection.
import "monaco-editor/internal/common/workers";
import "monaco-editor/languages/definitions/xml/register";

import type { InputProps } from "./code-input";

globalThis.MonacoEnvironment = {
  getWorker(_workerId, label) {
    return label === "json"
      ? new Worker(new URL("./json.worker.ts", import.meta.url), { type: "module" })
      : new Worker(new URL("./editor.worker.ts", import.meta.url), { type: "module" });
  },
};

jsonDefaults.setDiagnosticsOptions({
  ...jsonDefaults.diagnosticsOptions,
  enableSchemaRequest: false,
});

export function MonacoInput({
  language,
  label,
  value,
  onChange,
  onError,
}: InputProps & { onError: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const getValue = useEffectEvent(() => value);
  const change = useEffectEvent(onChange);
  const fail = useEffectEvent(onError);

  useEffect(() => {
    if (!host.current) return;

    const fontFamily = getComputedStyle(host.current).getPropertyValue("--site-mono").trim();
    let textModel: editor.ITextModel | undefined;
    let instance: editor.IStandaloneCodeEditor;
    try {
      textModel = editor.createModel(getValue(), language);
      instance = editor.create(host.current, {
        model: textModel,
        ariaLabel: label,
        theme: "vs-dark",
        fontFamily,
        automaticLayout: true,
        tabFocusMode: true,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        stickyScroll: { enabled: false },
        detectIndentation: false,
        tabSize: 4,
        links: false,
      });
    } catch {
      textModel?.dispose();
      fail();
      return;
    }

    // Monaco can measure the fallback font before the webfont loads.
    const font = `14px ${fontFamily}`;
    if (!document.fonts.check(font)) {
      void document.fonts.load(font).then(editor.remeasureFonts, () => {});
    }

    // Monaco owns edits until the input is reset or the conversion direction changes.
    const subscription = textModel.onDidChangeContent(() => change(textModel.getValue()));

    return () => {
      subscription.dispose();
      instance.dispose();
      textModel.dispose();
    };
  }, [label, language]);

  return <div ref={host} className="h-full" />;
}
