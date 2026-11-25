---
title: 语言服务与 Server API 参考
description: 查阅 @eihrteam/xml-lsp 导出的核心语言服务方法、Node.js 与浏览器 Server 入口以及无编辑器 Worker 客户端 API。
order: 3
pageType: api
---

`@eihrteam/xml-lsp` 将无传输依赖的纯计算核心封装在 `createXmlLanguageService()` 中，并在其上提供标准 LSP 3.17 服务端包装（Node.js stdio、Dedicated Worker 与自定义 transport）以及轻量级浏览器客户端。本页列出全部核心 API 的语法、参数与行为。

## 语法

按核心语言服务、LSP Server 启动器与浏览器客户端三组说明。

### 核心语言服务：`createXmlLanguageService()` 与 `schemaInfo`

从 `@eihrteam/xml-lsp` 或 `@eihrteam/xml-lsp/language-service` 导入，可在 Node.js、网页主线程和 Dedicated Worker 中直接使用：

```ts
import { createXmlLanguageService, schemaInfo } from "@eihrteam/xml-lsp";

const service = createXmlLanguageService();
```

`schemaInfo` 包含构建期编译自参考 XSD 的元信息（如版本、源路径与 SHA-256 摘要）。`service` 实例提供以下方法：

| 方法 | 参数与返回值行为 |
| --- | --- |
| `openDocument({ uri, version, text })` | 按独立 `uri` 打开文档，成功返回 `true` |
| `updateDocument(uri, version, changes)` | 按数组顺序应用增量或全文变更（变更项省略 `range` 时替换全文）；拒绝相同或更旧的 `version` |
| `getVersion(uri)` | 返回当前文档版本号 |
| `closeDocument(uri)` | 关闭并释放指定 `uri` 的语法树与缓存 |
| `diagnostics(uri)` | 返回语法、编译期 Schema 与 `@eihrteam/xml` 转换器三层诊断数组（`Diagnostic[]`） |
| `completion(uri, position, options?)` | 返回 LSP `CompletionList`；传入 `{ snippets: true }` 可启用片段补全 |
| `hover(uri, position, options?)` | 返回 LSP `Hover`；传入 `{ markdown: false }` 可返回纯文本说明 |
| `formatting(uri, options, range?)` | 返回安全的全文或指定 `range` 的 `TextEdit[]` |
| `documentSymbols(uri)` | 返回树状文档大纲（`DocumentSymbol[]`） |
| `foldingRanges(uri, lineOnly?)` | 返回可折叠区间数组（`FoldingRange[]`） |
| `linkedEditing(uri, position)` | 返回匹配起止元素名称的联动编辑区间 |
| `documentLinks(uri)` | 返回文档中可识别的 HTTP(S) 链接区间 |
| `codeActions(uri, range, diagnostics)` | 根据当前版本的诊断返回显式 Quick Fix 操作数组 |
| `dispose()` | 释放服务内保存的全部文档与状态 |

### Language Server 入口

根据目标运行环境选择对应的子路径启动 LSP 3.17 服务端：

```ts
// 自定义 transport（在 connection.listen() 之前调用）
import { registerServer } from "@eihrteam/xml-lsp/server";
registerServer(connection, options);

// Node.js stdio 进程
import { startNodeServer } from "@eihrteam/xml-lsp/node";
startNodeServer(options);

// Dedicated Worker 全局作用域
import { startBrowserServer } from "@eihrteam/xml-lsp/browser";
const session = startBrowserServer(self, options);
```

- `options`（`ServerOptions`，可选）：
  - `diagnosticDelayMs`（`number`，默认 `200`）：文本变更后推送诊断前的防抖延迟（毫秒）。
- `@eihrteam/xml-lsp/worker` 是可直接作为 Module Worker 入口部署的脚本文件，内部自动调用 `startBrowserServer(self)`。
- 命令行入口 `skland-xml-language-server --stdio` 内部调用 `startNodeServer()`。

### 无编辑器浏览器 Worker 客户端：`connectBrowserClient()`

从 `@eihrteam/xml-lsp/browser-client` 导入，用于浏览器端需要 LSP 能力但不接入 Monaco/Ace 的场景（例如在线预览器、校验工具或网页版 Agent）：

```ts
import { connectBrowserClient } from "@eihrteam/xml-lsp/browser-client";

const client = await connectBrowserClient(worker, {
  signal: abortController.signal,
  onUnexpectedClose: (reason) => console.error("Worker 异常关闭：", reason),
});
```

- `worker`：使用 `{ type: "module" }` 创建的同源 `Worker` 实例。
- `options.signal`（`AbortSignal`，可选）：用于立即取消初始化或中途终止会话与 Worker。
- `options.onUnexpectedClose`（回调，可选）：初始化完成后 Worker 出现运行时错误或异常退出时触发。
- `client.open(uri, text, diagnosticsCallback)`：打开文档并返回句柄，句柄暴露 `change`、`completion`、`hover`、`formatting`、`symbols`、`folding`、`linkedEditing`、`links`、`codeActions` 与 `close` 方法。
- `await client.dispose()`：释放整个客户端会话并关闭 Worker。

## 描述

调用语言服务和服务端时需注意以下坐标与版本约定：

- **位置坐标系**：所有 `position` 与 `range` 均使用从零开始的行号（`line`）与 UTF-16 字符偏移（`character`），与 LSP 3.17、Monaco 和 Ace 保持一致。
- **单调递增版本号**：需要撤销、重做或高频编辑的宿主必须为每次 `updateDocument()` 分配严格递增的 `version`。服务端请求与浏览器客户端在检测到版本变化后会自动丢弃过期的异步结果，避免旧诊断覆盖新内容。
- **客户端能力协商**：通过 LSP 连接时，服务器会依据初始化握手中客户端声明的能力动态决定是否返回补全 snippet、诊断关联位置、Markdown 悬停内容与版本化快速修复。

## 示例

以下示例展示在 Node.js 进程中直接调用 `createXmlLanguageService()` 获取补全项与诊断列表，并在完成后释放资源：

```ts
import { createXmlLanguageService, schemaInfo } from "@eihrteam/xml-lsp";

const service = createXmlLanguageService();
const uri = "inmemory:///wiki/page.skland.xml";

service.openDocument({
  uri,
  version: 1,
  text: "<sklandDocument><description><",
});

const { items } = service.completion(
  uri,
  { line: 0, character: 30 },
  { snippets: true },
);
const diagnostics = service.diagnostics(uri);

console.log("Schema version:", schemaInfo.version);
console.log("Completion count:", items.length);
console.log("Diagnostics:", diagnostics.map((d) => d.message));

service.closeDocument(uri);
service.dispose();
```

执行后，`items` 包含 `<description>` 中允许的所有块级与行内元素候选，`diagnostics` 会精确报告未闭合元素及缺少 `<itemId>` 等问题。

## 另见

- [Language Server Protocol 概览](../overview/)：查看全部子路径与能力矩阵
- [编辑器接入指南](../editor-integration/)：查看 `createMonacoClient()` 与 `createAceClient()` 的集成方式
- [架构、诊断范围与运行边界](../architecture-and-limits/)：了解诊断分层、安全格式化与预算上限
- [Agent 接入指南](../../guides/agent-integration/)：在自动化工作流中包装 `diagnostics()`
