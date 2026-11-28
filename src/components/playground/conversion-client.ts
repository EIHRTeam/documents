import type {
  ConversionRequest,
  ConversionResponse,
  ConversionWorkerRequest,
  ConversionWorkerResponse,
} from "./conversion";

type CompleteConversion = (response: ConversionResponse | null) => void;
type ConversionWorker = { worker: Worker; pending: Map<number, CompleteConversion> };

let sharedWorker: ConversionWorker | undefined;
let nextId = 0;

function getWorker() {
  if (sharedWorker) return sharedWorker;

  const worker = new Worker(new URL("./conversion.worker.ts", import.meta.url), { type: "module" });
  const pending = new Map<number, CompleteConversion>();

  worker.onmessage = ({ data }: MessageEvent<ConversionWorkerResponse>) => {
    const complete = pending.get(data.id);
    pending.delete(data.id);
    complete?.(data.response);
  };

  function handleError() {
    if (sharedWorker?.worker !== worker) return;

    sharedWorker = undefined;
    worker.terminate();
    for (const complete of pending.values()) complete(null);
    pending.clear();
  }

  worker.onerror = worker.onmessageerror = handleError;
  sharedWorker = { worker, pending };
  return sharedWorker;
}

export function requestConversion(request: ConversionRequest, complete: CompleteConversion) {
  const { worker, pending } = getWorker();
  const id = ++nextId;
  pending.set(id, complete);

  try {
    worker.postMessage({ ...request, id } satisfies ConversionWorkerRequest);
  } catch (error) {
    pending.delete(id);
    throw error;
  }

  return () => {
    // Drop this result without interrupting other converters using the worker.
    pending.delete(id);
  };
}
