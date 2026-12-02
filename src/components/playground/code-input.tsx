import { useEffect, useState } from "react";

import styles from "./playground.module.css";

export type InputProps = {
  language: "xml" | "json";
  label: string;
  value: string;
  onChange: (value: string) => void;
};

type Editor = (typeof import("./monaco-input"))["MonacoInput"];

export function CodeInput({ resetVersion, ...props }: InputProps & { resetVersion: number }) {
  const [Monaco, setMonaco] = useState<Editor>();
  const [nativeFocused, setNativeFocused] = useState(false);

  useEffect(() => {
    // Keep Monaco's browser-only dependencies out of the server bundle.
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let active = true;
    void import("./monaco-input").then(
      ({ MonacoInput }) => {
        if (active) setMonaco(() => MonacoInput);
      },
      () => {
        // Keep the editable text area if the Monaco bundle fails to load.
      },
    );
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className={styles.code}>
      {Monaco && !nativeFocused ? (
        <Monaco key={resetVersion} {...props} onError={() => setMonaco(undefined)} />
      ) : (
        <textarea
          aria-label={props.label}
          value={props.value}
          onChange={(event) => props.onChange(event.target.value)}
          onFocus={() => setNativeFocused(true)}
          onBlur={() => setNativeFocused(false)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          wrap="off"
        />
      )}
    </div>
  );
}
