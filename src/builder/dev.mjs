import { watch } from "chokidar";
import { setTimeout as delay } from "node:timers/promises";

import { withLock } from "./build.mjs";
import { buildCatalog } from "./catalog.mjs";
import { generateApp } from "./generate.mjs";
import { readProject } from "./project.mjs";
import { nextBin, startNode, waitForChild } from "./toolchain.mjs";

export async function dev(initial, host, port) {
  const { root, app } = initial;
  await withLock(`${app}.lock`, async () => {
    let child;
    let childExit;
    let stopping = false;
    let pending = Promise.resolve();
    let queued = false;
    const watcher = watch([], {
      ignoreInitial: true,
      ignored: /(^|[/\\])(?:\.documents|node_modules)(?:[/\\]|$)/,
    });
    let finish;
    const stopped = new Promise((resolve) => {
      finish = resolve;
    });

    async function stopChild() {
      if (!child || !childExit) return;
      const previous = child;
      child = undefined;
      previous.kill("SIGTERM");
      await childExit;
    }

    function start() {
      const process = startNode(nextBin, ["dev", "--hostname", host, "--port", String(port)], app);
      child = process;
      childExit = waitForChild(process)
        .catch((error) => {
          if (process === child && !stopping) finish(error);
        })
        .then(() => {
          if (process === child && !stopping) finish();
        });
    }

    async function refresh() {
      const project = await readProject(root, "dev");
      project.target = "dev";
      const { manifest } = await buildCatalog(project);
      const newConfig = JSON.stringify(project.config);
      const restart = child && newConfig !== lastConfig;
      if (restart) await stopChild();
      await generateApp(project, manifest);
      watcher.add([project.content, project.components, project.publicDir]);
      lastConfig = newConfig;
      if (!child && !stopping) start();
    }

    let lastConfig;
    function queueRefresh() {
      if (queued || stopping) return;
      queued = true;
      pending = pending
        .then(async () => {
          await delay(65);
          queued = false;
          if (!stopping) await refresh();
        })
        .catch((error) => console.error(`docs: ${error.message}`));
    }

    const stop = () => finish();
    try {
      await refresh();
      watcher.add(`${root}/docs.config.json`).on("all", queueRefresh);
      watcher.on("error", (error) => console.error(`docs: ${error.message}`));
      process.once("SIGINT", stop);
      process.once("SIGTERM", stop);
      const error = await stopped;
      if (error) throw error;
    } finally {
      stopping = true;
      process.off("SIGINT", stop);
      process.off("SIGTERM", stop);
      await watcher.close();
      await pending;
      await stopChild();
    }
  });
}
