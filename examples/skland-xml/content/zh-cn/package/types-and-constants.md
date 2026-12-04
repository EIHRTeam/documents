---
title: 类型与选项参考
description: 查阅 @eihrteam/xml 导出的转换选项、结果类型、内部 DocumentModel 结构以及内置校验常量。
order: 3
pageType: reference
---

`@eihrteam/xml` 随包发布完整的 TypeScript 类型声明，覆盖转换选项、结果结构以及中间数据模型 `DocumentModel`。本页按选项类型、结果类型与文档模型三组列出完整定义。

## 转换与渲染选项

转换函数的配置项集中在 `RenderJsonOptions`、`RenderWikiJsonOptions` 与 `ConvertOptions` 三个接口中。

### `RenderJsonOptions`

```ts
export interface RenderJsonOptions {
  referenceJson?: string | object
}
```

- `referenceJson`（可选）：参考 JSON（支持字符串或对象，兼容展示态 `InfoRoot`、内层 `InfoItem` 与提交态 `SubmitRoot`）。传入后，渲染器会按内容签名匹配并优先复用原有组件、块、章节和表格 ID；如果传入的 `referenceJson` 格式无效，渲染阶段会抛出 `XmlWikiConversionError`。

### `RenderWikiJsonOptions`

```ts
export interface RenderWikiJsonOptions extends RenderJsonOptions {
  wrapInfoRoot?: boolean
  envelope?: Record<string, unknown>
}
```

- `wrapInfoRoot`（可选，默认 `true`）：设为 `true` 时输出外层包含 `{ code, message, timestamp, data: { item } }` 的完整 `InfoRoot`；设为 `false` 时仅输出内层 `InfoItem` 对象。
- `envelope`（可选）：自定义外层信封字段，仅在 `wrapInfoRoot !== false` 时生效。默认值为 `{ code: 0, message: "OK", timestamp: "0" }`，传入的键值会覆盖对应默认字段。

### `ConvertOptions`

```ts
export type XmlWikiFormat = "wiki-json" | "xml"

export interface ConvertOptions extends RenderWikiJsonOptions {
  from: XmlWikiFormat
  to: XmlWikiFormat
}
```

仅用于通用函数 `convert()`。当 `to` 为 `'xml'` 时，继承自 `RenderWikiJsonOptions` 的选项会被忽略。

## 结果与批量类型

单条转换与批量转换共享以下结果与条目接口定义：

```ts
export interface ConversionResult {
  text: string
  warnings: string[]
}

export interface WikiJsonToXmlBatchEntry<TMeta = unknown> {
  source: string | object
  meta?: TMeta
}

export interface WikiJsonToXmlBatchItem<TMeta = unknown> extends ConversionResult {
  meta?: TMeta
}

export interface WikiJsonToXmlBatchResult<TMeta = unknown> {
  items: WikiJsonToXmlBatchItem<TMeta>[]
  warnings: string[]
}

export interface ConversionBatchEntry<TMeta = unknown> {
  source: string
  meta?: TMeta
}

export interface ConversionBatchItem<TMeta = unknown> extends ConversionResult {
  meta?: TMeta
}

export interface ConversionBatchResult<TMeta = unknown> {
  items: ConversionBatchItem<TMeta>[]
  warnings: string[]
}
```

## 中间文档模型 `DocumentModel`

`parseXml()`、`parseWikiJson()` 与 `parseSubmitJson()` 均返回 `DocumentModel` 实例，用于在内存中进行与序列化格式无关的检查和修改：

```ts
export interface DocumentModel {
  itemId: string
  name: string
  cover: string
  coverShowInDetail: boolean
  subTypes: SubType[]
  description: Block[]
  chapterGroups: ChapterGroup[]
  commitMsg?: string
  publicMeta?: Record<string, unknown>
}
```

`DocumentModel` 关联的主要联合与子接口按层次分为四组：

- **元信息与结构**：`SubType`、`ChapterGroup`、`Chapter`、`Tab`、`ImageIntro`、`TableRow`、`AudioItem`、`AudioTab`。
- **块级联合 `Block`**：`ParagraphBlock`、`QuoteBlock`、`ListBlock`（含 `ListItem`）、`ExternalVideoBlock`、`HorizontalLineBlock`、`ImageBlock`、`ComplexTableBlock`（含 `ComplexTableCell`）。
- **行内联合 `Inline`**：`TextRunInline`、`LinkInline`、`EntryRefInline`、`EmojiInline`、`PronunciationInline`、`AnnotationInline`。
- **对话章节联合 `DialogEntry`**：`DialogMessage`（含 `DialogMessageContent` = `DialogText | DialogImage`）、`DialogBranches`（含 `DialogBranch`）、`DialogDivider`。

<Callout type="info" title="字段可选性与默认值">
`commitMsg` 仅在提交态 JSON 或 XML 中显式提供 `<commitMsg>` 时存在；`publicMeta` 仅在源数据携带平台保留元信息且非空时存在。修改 `DocumentModel` 后再调用 `renderXml()` 或 `renderWikiJson()` 时，渲染器会自动重新执行模型校验。
</Callout>

## 内置校验常量参考

`@eihrteam/xml` v1.0.0 内部维护了一组用于校验和映射的常量表（未从主入口直接导出，供文档查阅与编写校验逻辑时对齐）：

| 常量类别 | 允许值 / 映射规则 |
| --- | --- |
| `<color value>` | 20 个预设色值：`s_1`–`s_4`、`r_1`–`r_6`、`f_orange`、`f_turquoise`、`f_green`、`f_sandstone`、`f_yellow`、`f_red`、`f_blue`、`f_brown`、`f_violet`、`f_blueness` |
| `<entry type>` | `card-big` ↔ `card-big`、`link-img` ↔ `link-imgText`、`link-txt` ↔ `link-text` |
| `<video kind>` | `skland`、`bilibili` |
| `<table header>` | `none`、`row`、`col`、`both` |
| `<message side>` | `me`、`other` |
| 默认章节总宽（用于省略 `widths` 的复杂表格） | `large`: `1160`、`middle`: `754.7`、`small`: `349.3` |

## 示例

以下示例展示如何使用 `parseXml()` 修改 `DocumentModel` 的标题，再通过 `renderWikiJson()` 输出自定义外层信封的展示态 JSON：

```ts
import { parseXml, renderWikiJson } from "@eihrteam/xml";

const doc = parseXml(xmlText);
doc.name = `${doc.name}（修订版）`;

const output = renderWikiJson(doc, {
  wrapInfoRoot: true,
  envelope: { timestamp: "1735689600" },
});
```

## 另见

- [`convert()` 与转换函数](../convert/)：查阅使用这些选项和类型的全部函数
- [XML 元素概览](../../elements/overview/)：核对所有元素属性和预设颜色表
- [映射总览](../../mapping/overview/)：了解 `DocumentModel` 字段如何落盘到 JSON 与 XML
