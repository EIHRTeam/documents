import type { Locale } from "@/config/site";

function example({
  name,
  beforeBold,
  bold,
  afterBold,
  blockId,
}: {
  name: string;
  beforeBold: string;
  bold: string;
  afterBold: string;
  blockId: string;
}) {
  const xml = `<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>${name}</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <description>${beforeBold}<b>${bold}</b>${afterBold}</description>
</sklandDocument>
`;

  const wikiJson = {
    itemId: "1",
    name,
    brief: {
      associate: null,
      composite: null,
      name,
      cover: "",
      subTypeList: [],
      description: {
        id: "document-id",
        blockIds: [blockId],
        blockMap: {
          [blockId]: {
            id: blockId,
            parentId: "document-id",
            align: "left",
            kind: "text",
            text: {
              inlineElements: [
                { kind: "text", text: { text: beforeBold } },
                { kind: "text", text: { text: bold }, bold: true },
                { kind: "text", text: { text: afterBold } },
              ],
              kind: "body",
            },
          },
        },
        authorMap: {},
        version: "1.0.0",
      },
    },
    document: {
      chapterGroup: [],
      extraInfo: { illustration: "", showType: "", composite: "" },
      widgetCommonMap: {},
      documentMap: {},
    },
  };

  return { xml, "wiki-json": `${JSON.stringify(wikiJson, null, 4)}\n` };
}

// The block IDs match the converter's output for each localized XML example.
export const playgroundExamples = {
  en: example({
    name: "Sample entry",
    beforeBold: "This is a ",
    bold: "sample",
    afterBold: " description.",
    blockId: "Do0Cu79Hdgr4",
  }),
  "zh-cn": example({
    name: "示例条目",
    beforeBold: "这是一段",
    bold: "示例",
    afterBold: "文本。",
    blockId: "1Iz5f5E7XrY3",
  }),
  "zh-hant": example({
    name: "範例條目",
    beforeBold: "這是一段",
    bold: "範例",
    afterBold: "文字。",
    blockId: "A4TWzB5siryE",
  }),
} satisfies Record<Locale, ReturnType<typeof example>>;
