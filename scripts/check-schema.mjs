import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { xmlToWikiJson } from "@eihrteam/xml";

const schemaPath = fileURLToPath(new URL("../public/schema/skland-wiki-v1.xsd", import.meta.url));
const fixtures = ["sample", "dialog", "tabbed-audio", "emoji-and-annotation", "compatibility"];
const referencePages = ["en", "zh-cn", "zh-hant"].flatMap((locale) =>
  ["index.mdx", "limitations.md"].map((page) => `src/content/docs/${locale}/schema/${page}`),
);
const schemaRejection = 3;

function check(name, xml, { xsd = true, conversion = true } = {}) {
  const { error, status, signal, stderr } = spawnSync(
    "xmllint",
    ["--nonet", "--noout", "--schema", schemaPath, "-"],
    { input: xml, encoding: "utf8" },
  );
  if (error?.code === "ENOENT") {
    throw new Error("Install xmllint with XML Schema support (libxml2-utils on Debian or Ubuntu).");
  }
  if (error) throw new Error(`${name}: could not run xmllint.`, { cause: error });
  const expectedStatus = xsd ? 0 : schemaRejection;
  assert.equal(
    status,
    expectedStatus,
    `${name}: xmllint expected status ${expectedStatus}, got ${signal || status}.\n${stderr.trim()}`,
  );

  if (conversion === true) {
    try {
      xmlToWikiJson(xml);
    } catch (cause) {
      throw new Error(`${name}: XML → Wiki JSON failed: ${cause.message}`, { cause });
    }
  } else {
    assert.throws(() => xmlToWikiJson(xml), conversion, `${name}: expected converter rejection.`);
  }
}

function document(content, { description = "" } = {}) {
  return `<sklandDocument>
    <itemId>1</itemId>
    <metainfo><name>示例条目</name><cover/><subTypes/></metainfo>
    <description>${description}</description>
    ${content}
</sklandDocument>`;
}

function chapter(content, attributes = "") {
  return `<chapters name="示例"><chapter name="示例" ${attributes}>${content}</chapter></chapters>`;
}

function dialogBranch(first, last) {
  return chapter(
    `<branches><branch name="分支">${first}${last}</branch></branches>`,
    'dialog="true"',
  );
}

function message(side, content = "<text>示例</text>") {
  return `<message side="${side}" avatar="https://example.com/avatar.png">${content}</message>`;
}

for (const fixture of fixtures) {
  const path = `schema-fixtures/${fixture}.xml`;
  check(path, readFileSync(new URL(path, import.meta.url), "utf8"));
}

for (const path of referencePages) {
  const markdown = readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
  const examples = markdown.matchAll(/^```xml(?: ([^\r\n]+))?\r?\n([\s\S]*?)^```[ \t]*\r?$/gm);
  for (const example of examples) {
    const [, meta, xml] = example;
    const line = markdown.slice(0, example.index).split("\n").length;
    const name = `${path}:${line}`;
    assert.ok(
      !meta || meta === "invalid" || meta === "xsd-invalid",
      `${name}: unknown XML fence metadata.`,
    );
    check(name, xml, {
      xsd: meta !== "xsd-invalid",
      conversion: meta === "invalid" ? /./ : true,
    });
  }
}

for (const [element, description, conversion] of [
  ["color", '<color value="unknown">示例</color>', /Unsupported XML color/],
  ["entry", '<entry type="unknown" id="1"/>', /Unsupported entry type/],
  ["video", '<video kind="unknown" id="1"/>', /Unsupported external video kind/],
  [
    "table",
    '<table header="unknown" widths="100"><tr><td>示例</td></tr></table>',
    /Unsupported table header mode/,
  ],
]) {
  check(`unsupported ${element} value`, document("", { description }), { xsd: false, conversion });
}

check("unsupported dialog side", document(chapter(message("unknown"), 'dialog="true"')), {
  xsd: false,
  conversion: /with side 'me' or 'other'/,
});
check(
  "simple table row with one cell",
  document(chapter("<table><row><cell>示例</cell></row></table>", 'table="true"')),
  { xsd: false, conversion: /exactly 2 cells/ },
);

const annotation = "<annotation><title>标题</title><content>说明</content></annotation>";
check(
  "annotation nested through a style",
  document("", {
    description: `<annotation><title><b>${annotation}</b></title><content/></annotation>`,
  }),
  { xsd: false, conversion: /Nested annotations/ },
);
check(
  "table nested through a cell annotation",
  document("", {
    description:
      '<table widths="100"><tr><td><b><annotation><title>标题</title><content><quote><table widths="100"><tr><td>示例</td></tr></table></quote></content></annotation></b></td></tr></table>',
  }),
  { xsd: false, conversion: /Nested tables/ },
);
check(
  "annotation nested through a table",
  document("", {
    description: `<annotation><title/><content><table widths="100"><tr><td>${annotation}</td></tr></table></content></annotation>`,
  }),
  { xsd: false, conversion: /Nested annotations/ },
);
check(
  "repeated metainfo name",
  document("").replace("<name>示例条目</name>", "<name>示例条目</name><name>多余名称</name>"),
  { xsd: false },
);

check("missing root itemId", document("").replace("<itemId>1</itemId>", ""), {
  conversion: /Expected <itemId> inside <sklandDocument>/,
});
check(
  "dialog branch must start with me",
  document(dialogBranch(message("other"), message("other"))),
  {
    conversion: /must start with 'me' and end with 'other'/,
  },
);
check(
  "dialog branch first message must omit images",
  document(
    dialogBranch(message("me", '<image src="https://example.com/image.png"/>'), message("other")),
  ),
  { conversion: /first message cannot contain an image/ },
);
check(
  "audio chapter cannot mix direct and tabbed lists",
  document(chapter("<audios/><tab><audios/></tab>", 'audio="true"')),
  { conversion: /cannot contain both direct <audios> and <tab>/ },
);
check(
  "complex table width count",
  document("", { description: '<table widths="100,100"><tr><td>示例</td></tr></table>' }),
  { conversion: /widths count 2 does not match logical column count 1/ },
);
check("invalid publicMeta JSON", document("<publicMeta>?</publicMeta>"), {
  conversion: /Invalid <publicMeta> JSON/,
});
check(
  "image whose id or format cannot be inferred",
  document("", {
    description:
      "<img><width>100</width><height>100</height><size>large</size><url>https://example.com/image.png</url><description/></img>",
  }),
  { conversion: /Could not infer image id and format/ },
);

console.log("SKLAND Wiki XML schema fixtures and reference examples passed.");
