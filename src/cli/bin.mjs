#!/usr/bin/env node
import { main } from "./main.mjs";

try {
  await main(process.argv.slice(2));
} catch (error) {
  console.error(`docs: ${error.message}`);
  process.exitCode = 1;
}
