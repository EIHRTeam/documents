---
title: 从 JSON 迁移
description: 将现有的 item/info 或 item/update JSON 条目转换为 XML，编辑后使用 referenceJson 保留原有组件 ID。
order: 3
pageType: guide
---

在日常维护森空岛 Wiki 条目时，最常见的工作流是从已有条目 JSON 出发，转为 XML 完成修改后再渲染回 JSON 提交。本指南介绍如何正确区分读取模型与提交模型、如何在修改后使用 [`referenceJson`](../../glossary/reference-json/) 复用组件 ID，以及往返转换中需要了解的[语义等价](../../glossary/semantic-equivalence/)边界。

## 目标与前置

完成本指南后，你将能够把既有的 `InfoRoot`、`InfoItem` 或 `SubmitRoot` JSON 安全迁移为 XML，并在编辑完成后生成尽量保留原始 ID 的更新 JSON。

- 本地已安装 Node.js 20 及以上版本，并已安装 `@eihrteam/xml@1.0.0`。
- 手头已有一份本地保存的条目 JSON 文件（本工具不包含网络抓取与认证能力）。

## 步骤

按格式区分、转换编辑与 ID 复用三个步骤完成迁移。

### 1. 确认源 JSON 属于 `json` 还是 `submit-json`

转换器区分两种 JSON 结构，选择错误的输入格式会导致根结构报错：

- **`json`（API 中称为 `'wiki-json'`）**：`item/info` 读取模型，可以是裸条目对象 [`InfoItem`](../../glossary/info-root/)（包含 `itemId`、`brief`、`document`），也可以是包含 `data.item` 的完整 [`InfoRoot`](../../glossary/info-root/) 响应信封。
- **`submit-json`**：`item/update` 写入模型 [`SubmitRoot`](../../glossary/submit-json/)，顶层为 `{ "commitMsg": "...", "item": { ... } }`。

### 2. 将源 JSON 转为 XML

在命令行中使用对应的 `--from` 参数导出可编辑的 XML：

```sh
# 读取模型（InfoRoot 或 InfoItem）转为 XML
xml convert --from json --to xml --input item-info.json --output item.xml

# 提交模型（SubmitRoot）转为 XML
xml convert --from submit-json --to xml --input item-submit.json --output item.xml
```

转换过程中，正文之外的公开字段（例如 `lang`、`status`、`tagIds`、`publishedAtTs`、`document.extraInfo` 与 `InfoRoot` 外层字段）会自动保存在顶层 `<publicMeta>` 元素中。编辑正文时请保留 `<publicMeta>` 内容不要误删。

### 3. 编辑 XML 并使用 `referenceJson` 渲染回 JSON

编辑 `item.xml` 后，如果直接调用 `xmlToWikiJson(editedXml)` 或 CLI `xml convert`，转换器会根据输入内容确定性地生成全新的内部 ID（`widgetCommonMap`、`documentMap`、`blockMap`、选项卡、表格行列等）。

为了尽量减少提交时的 diff 噪声并保留未修改组件的既有 ID，请在代码中使用 `referenceJson` 选项传入原始 JSON：

```ts
import { readFileSync, writeFileSync } from "node:fs";
import { submitJsonToXml, xmlToSubmitJson } from "@eihrteam/xml";

const originalSubmitJson = readFileSync("item-submit.json", "utf8");
// 初次迁移得到 XML（之后由编辑者修改保存为 edited.xml）
const initialXml = submitJsonToXml(originalSubmitJson).text;
const editedXml = readFileSync("edited.xml", "utf8") || initialXml;

const { text: updatedSubmitJson, warnings } = xmlToSubmitJson(editedXml, {
  referenceJson: originalSubmitJson,
});

writeFileSync("updated-submit.json", updatedSubmitJson, "utf8");
if (warnings.length) console.warn(warnings);
```

使用 `referenceJson` 时请记住以下规则：

- `referenceJson` 可以传入字符串或已解析对象，支持 `SubmitRoot`、`InfoRoot` 或裸 `InfoItem` 三种形态。
- 参考 JSON 的 `itemId` 必须与待渲染 XML 的 `<itemId>` 完全一致，否则会抛出 `referenceJson itemId does not match the rendered itemId.`。
- 编辑器或脚本在连续多次转换时，应始终缓存最近一次**成功转换**输出的 JSON 作为下一次的 `referenceJson`，这样新插入的组件也能在预览、diff 与最终提交之间保持稳定 ID；转换失败时不要覆盖缓存的参考 JSON。

### 4. 需要还原外层响应信封时使用 `wrapInfoRoot`

如果下游系统需要完整的 `InfoRoot`（含 `data.item` 及外层信封字段），在调用 `xmlToWikiJson()` 时传入 `wrapInfoRoot: true`：

```ts
import { xmlToWikiJson } from "@eihrteam/xml";

const { text } = xmlToWikiJson(editedXml, {
  referenceJson: originalInfoRootJson,
  wrapInfoRoot: true,
});
```

## 验证结果

将渲染后的 JSON 再次转回 XML，与你的 `edited.xml` 进行对比，检查以下项目确认迁移准确无误：

- 文本段落、标题、列表、表格单元格与对话分支内容完全一致。
- `<publicMeta>` 中保留的公开字段已准确还原到目标 JSON 的 `item`、`brief` 与 `document.extraInfo`。
- 理解预期的正常差异：`<publicMeta>` 内嵌 JSON 的键顺序可能重排；`<img>` 在规范化 XML 中总会输出 `<id>` 和 `<format>`；`submit-json` 中会为音频条目的 `audioList[*]` 生成或复用临时 `id`，而 `wiki-json` 输出会省略该字段。

## 下一步

- [`convert()` 与转换函数](../../package/convert/)：查阅全部转换 API 与选项签名
- [条目元信息与 `<publicMeta>` 对照](../../mapping/metainfo-and-public-meta/)：了解每个元数据字段的具体落点
- [循环引用与 ID 复用错误](../../errors/cycles-and-references/)：排查 `referenceJson` 校验失败原因
