import { writeFile } from "node:fs/promises";
import { z } from "zod";

import { ConfigSchema } from "../src/config/schema.mjs";

const schema = z.toJSONSchema(ConfigSchema);
await writeFile(
  new URL("../schemas/docs.schema.json", import.meta.url),
  JSON.stringify(schema, null, 2) + "\n",
);
