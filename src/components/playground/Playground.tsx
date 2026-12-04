"use client";

import type { XmlWikiFormat } from "@eihrteam/xml";
import { CheckIcon, CopyIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { builtinLocale, getPlaygroundLabels, type PlaygroundLabels } from "../../config/messages";
import { useDocsLocale } from "../../runtime/locale";

import { CodeInput } from "./code-input";
import { targetFormat, type ConversionResponse, type PlaygroundResult } from "./conversion";
import { requestConversion } from "./conversion-client";
import { playgroundExamples } from "./examples";
import styles from "./playground.module.css";

const formats = ["xml", "wiki-json"] as const;
const formatLabels = { xml: "XML", "wiki-json": "Wiki JSON" } as const;
type ConversionState = { pending: true } | ConversionResponse;

function CopyResult({ text, labels }: { text: string; labels: PlaygroundLabels }) {
  const [feedback, setFeedback] = useState<{ copied: boolean }>();
  const copied = feedback?.copied === true;
  const failed = feedback?.copied === false;

  useEffect(() => {
    if (!feedback?.copied) return;

    const timeout = setTimeout(() => setFeedback(undefined), 2000);
    return () => clearTimeout(timeout);
  }, [feedback]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setFeedback({ copied: true });
    } catch {
      setFeedback({ copied: false });
    }
  }

  return (
    <div className={styles.copyOverlay} data-copied={copied || undefined}>
      <span role="status" className={failed ? styles.copyError : "sr-only"}>
        {copied ? labels.copied : failed ? labels.copyFailed : ""}
      </span>
      <Button
        type="button"
        size="icon"
        variant="secondary"
        aria-label={copied ? labels.copied : labels.copy}
        title={copied ? labels.copied : labels.copy}
        onClick={copy}
      >
        {copied ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
      </Button>
    </div>
  );
}

function Output({
  label,
  labels,
  result,
}: {
  label: string;
  labels: PlaygroundLabels;
  result?: PlaygroundResult;
}) {
  return (
    <div className={styles.outputPane}>
      {result ? (
        <>
          <div role="region" aria-label={label} tabIndex={0} className={styles.outputText}>
            <pre>
              {result.highlightedHtml !== undefined ? (
                <code dangerouslySetInnerHTML={{ __html: result.highlightedHtml }} />
              ) : (
                <code>{result.text}</code>
              )}
            </pre>
          </div>
          <CopyResult text={result.text} labels={labels} />
        </>
      ) : (
        <p className={styles.emptyOutput}>{labels.emptyOutput}</p>
      )}
      <Badge variant="secondary" className={styles.outputBadge}>
        {labels.outputBadge}
      </Badge>
    </div>
  );
}

function Converter({
  title,
  initialFrom,
  initialInputs,
  switchable = false,
}: {
  title?: string;
  initialFrom: XmlWikiFormat;
  initialInputs: Partial<Record<XmlWikiFormat, string>>;
  switchable?: boolean;
}) {
  const labels = getPlaygroundLabels(useDocsLocale());
  const [from, setFrom] = useState(initialFrom);
  const [drafts, setDrafts] = useState<Partial<Record<XmlWikiFormat, string>>>({});
  const [resetVersion, setResetVersion] = useState(0);
  const [state, setState] = useState<ConversionState>();
  const cancelConversion = useRef<() => void>(null);
  const example = initialInputs[from] ?? "";
  const input = drafts[from] ?? example;
  const to = targetFormat(from);
  const pending = state && "pending" in state;
  const result = state && "ok" in state && state.ok ? state.result : undefined;
  const error = state && "ok" in state && !state.ok ? state.error : undefined;

  useEffect(
    () => () => {
      cancelConversion.current?.();
      cancelConversion.current = null;
    },
    [],
  );

  function clearResult() {
    cancelConversion.current?.();
    cancelConversion.current = null;
    setState(undefined);
  }

  function changeInput(text: string) {
    clearResult();
    setDrafts((current) => ({ ...current, [from]: text }));
  }

  function resetInput() {
    changeInput(example);
    setResetVersion((version) => version + 1);
  }

  function changeDirection(format: XmlWikiFormat) {
    if (format === from) return;
    clearResult();
    setFrom(format);
  }

  function runConversion() {
    if (cancelConversion.current || !input.trim()) return;
    setState({ pending: true });

    function finish(response: ConversionResponse | null) {
      cancelConversion.current = null;
      setState(response ?? { ok: false, error: labels.workerFailed });
    }

    try {
      cancelConversion.current = requestConversion({ from, source: input }, finish);
    } catch {
      finish(null);
    }
  }

  const editor = (
    <CodeInput
      label={`${formatLabels[from]} ${labels.input}`}
      language={from === "xml" ? "xml" : "json"}
      value={input}
      resetVersion={resetVersion}
      onChange={changeInput}
    />
  );

  return (
    <div className={styles.converter}>
      <div className={styles.toolbar}>
        {title && <span className={styles.toolbarTitle}>{title}</span>}
        <div className={styles.toolbarActions}>
          <Button type="button" variant="outline" onClick={resetInput}>
            {labels.reset}
          </Button>
          <Button type="button" disabled={pending || !input.trim()} onClick={runConversion}>
            {pending ? labels.converting : labels.convert}
          </Button>
        </div>
      </div>
      <Separator aria-hidden="true" />
      <div role="status" className="sr-only">
        {pending ? labels.converting : result ? labels.converted : ""}
      </div>
      {error !== undefined && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <div className={styles.panels}>
        <div className={styles.inputPane}>
          {switchable ? (
            <Tabs value={from} onValueChange={changeDirection} className="gap-0">
              <div className={styles.inputBar}>
                <TabsList variant="line" aria-label={labels.direction} activateOnFocus>
                  {formats.map((format) => (
                    <TabsTrigger key={format} value={format} className="min-w-16 px-3">
                      {formatLabels[format]}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>
              {formats.map((format) => (
                <TabsContent key={format} value={format} keepMounted tabIndex={-1}>
                  {format === from && editor}
                </TabsContent>
              ))}
            </Tabs>
          ) : (
            <>
              <div className={styles.inputBar}>
                <span className="text-sm font-medium">{formatLabels[from]}</span>
              </div>
              {editor}
            </>
          )}
        </div>
        <Output label={`${formatLabels[to]} ${labels.output}`} labels={labels} result={result} />
      </div>
      {!!result?.warnings.length && (
        <div role="status" className={styles.warnings}>
          <p>{labels.warnings}</p>
          <ul>
            {result.warnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function Playground({ title }: { title?: string }) {
  const context = useDocsLocale();

  return (
    <section aria-label={title || getPlaygroundLabels(context).playground} lang={context.lang}>
      <Converter
        title={title}
        initialFrom="xml"
        initialInputs={playgroundExamples[builtinLocale(context.locale, context.defaultLocale)]}
        switchable
      />
    </section>
  );
}

export function TryIt({
  title,
  initialInput,
  from = "xml",
}: {
  title?: string;
  initialInput: string;
  from?: XmlWikiFormat;
}) {
  const context = useDocsLocale();
  const [opened, setOpened] = useState(false);

  return (
    <details
      lang={context.lang}
      onToggle={(event) => {
        if (event.currentTarget.open) setOpened(true);
      }}
    >
      <summary>{getPlaygroundLabels(context).tryIt}</summary>
      {opened && (
        <Converter
          key={from}
          title={title}
          initialFrom={from}
          initialInputs={{ [from]: initialInput }}
        />
      )}
    </details>
  );
}
