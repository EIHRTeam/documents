"use client";

import type { XmlWikiFormat } from "@eihrteam/xml";
import { CheckIcon, CopyIcon } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { playgroundLabels, type PlaygroundLabels } from "@/config/messages";
import { defaultLocale, isLocale, locales, type Locale } from "@/config/site";

import { CodeInput } from "./code-input";
import {
  targetFormat,
  type ConversionRequest,
  type ConversionResponse,
  type PlaygroundResult,
} from "./conversion";
import { playgroundExamples } from "./examples";
import styles from "./playground.module.css";

const formats = ["xml", "wiki-json"] as const;
const formatLabels = { xml: "XML", "wiki-json": "Wiki JSON" } as const;
type ConversionState = { pending: true } | ConversionResponse;

function usePlaygroundLocale() {
  const { locale } = useParams<{ locale?: string }>();
  return locale && isLocale(locale) ? locale : defaultLocale;
}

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
  locale,
  initialFrom,
  initialInputs,
  switchable = false,
}: {
  title?: string;
  locale: Locale;
  initialFrom: XmlWikiFormat;
  initialInputs: Partial<Record<XmlWikiFormat, string>>;
  switchable?: boolean;
}) {
  const labels = playgroundLabels[locale];
  const [from, setFrom] = useState(initialFrom);
  const [drafts, setDrafts] = useState<Partial<Record<XmlWikiFormat, string>>>({});
  const [resetVersion, setResetVersion] = useState(0);
  const [state, setState] = useState<ConversionState>();
  const worker = useRef<Worker>(null);
  const example = initialInputs[from] ?? "";
  const input = drafts[from] ?? example;
  const to = targetFormat(from);
  const pending = state && "pending" in state;
  const result = state && "ok" in state && state.ok ? state.result : undefined;
  const error = state && "ok" in state && !state.ok ? state.error : undefined;

  useEffect(
    () => () => {
      worker.current?.terminate();
      worker.current = null;
    },
    [],
  );

  function clearResult() {
    worker.current?.terminate();
    worker.current = null;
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
    if (worker.current || !input.trim()) return;
    setState({ pending: true });

    function finish(job: Worker, response: ConversionResponse) {
      if (worker.current !== job) return;
      job.terminate();
      worker.current = null;
      setState(response);
    }

    try {
      const job = new Worker(new URL("./conversion.worker.ts", import.meta.url), {
        type: "module",
      });
      worker.current = job;
      job.onmessage = ({ data }: MessageEvent<ConversionResponse>) => finish(job, data);
      job.onerror = job.onmessageerror = () =>
        finish(job, { ok: false, error: labels.workerFailed });
      job.postMessage({ from, source: input } satisfies ConversionRequest);
    } catch {
      worker.current?.terminate();
      worker.current = null;
      setState({ ok: false, error: labels.workerFailed });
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
  const locale = usePlaygroundLocale();

  return (
    <section aria-label={title || playgroundLabels[locale].playground} lang={locales[locale].lang}>
      <Converter
        title={title}
        locale={locale}
        initialFrom="xml"
        initialInputs={playgroundExamples[locale]}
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
  const locale = usePlaygroundLocale();
  const [opened, setOpened] = useState(false);

  return (
    <details
      lang={locales[locale].lang}
      onToggle={(event) => {
        if (event.currentTarget.open) setOpened(true);
      }}
    >
      <summary>{playgroundLabels[locale].tryIt}</summary>
      {opened && (
        <Converter
          key={from}
          title={title}
          locale={locale}
          initialFrom={from}
          initialInputs={{ [from]: initialInput }}
        />
      )}
    </details>
  );
}
