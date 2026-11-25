---
title: Language Server Protocol 概览
description: 了解 @eihrteam/xml-lsp 的定位、安装方式、支持能力矩阵、子路径导出以及与 @eihrteam/xml 的协作关系。
order: 1
pageType: reference
---

`@eihrteam/xml-lsp` 是面向森空岛 Wiki XML 的本地 Language Server Protocol（LSP 3.17）工具包，为桌面编辑器（VS Code）、浏览器编辑器（Monaco、Ace）、Chromium MV3 扩展以及自动化 Agent 提供实时诊断、上下文补全、悬停文档、安全格式化与快速修复。

工具包完全在本地运行，不发起任何网络请求，并禁用 XML DTD 解析。它基于编译后的 XSD 1.0 元数据与锁定版本的 `@eihrteam/xml@1.0.0` 构建，使静态结构提示与转换器语义校验保持一致。

## 环境要求与安装

`@eihrteam/xml-lsp` 以纯 ESM 发布（协议为 Apache-2.0），在 Node.js 环境要求 **Node.js `>=24.11.0`**；其语言服务、Worker 服务端及浏览器客户端产物为纯 JavaScript，可在浏览器主线程与 Dedicated Worker 中运行。

使用包管理器安装：

```sh
pnpm add @eihrteam/xml-lsp
```

如果计划接入 Monaco 或 Ace 编辑器，还需要安装对应的可选 peer 依赖：

- `monaco-editor`（`^0.57.0 || ^0.58.0`）
- `ace-builds`（`^1.45.2`）

## 核心能力矩阵

`@eihrteam/xml-lsp` 的核心语言服务同时服务于 Node.js stdio 与浏览器 Worker 两种传输层，覆盖以下能力：

| 能力 | LSP 特性 / 方法 | 说明 |
| --- | --- | --- |
| 三层实时诊断 | `textDocument/publishDiagnostics` | 依次执行 Lezer 容错语法检查、编译期 XSD 静态结构校验与 `@eihrteam/xml` 转换器校验 |
| 上下文补全 | `textDocument/completion` | 基于当前父元素与状态机补全子元素、属性名、枚举值，并支持可选 snippet 片段 |
| 悬停提示 | `textDocument/hover` | 展示当前元素的上下文类型、允许属性、合法取值与子元素摘要（支持 Markdown 或纯文本） |
| 安全格式化 | `textDocument/formatting` / `rangeFormatting` | 仅调整 element-only 容器中的缩进空白，完整保留 mixed content、CDATA 与 `xml:space="preserve"` |
| 大纲与折叠 | `documentSymbol` / `foldingRange` | 生成层级文档大纲与可折叠元素区间 |
| 关联编辑与链接 | `linkedEditingRange` / `documentLink` | 同步修改起止元素名称，并识别可跳转的 HTTP(S) 链接 |
| 快速修复 | `textDocument/codeAction` | 基于当前版本诊断提供显式 Quick Fix（例如补全缺失的结束标记） |

## 子路径导出速查

包按职责拆分为多个子路径，宿主只引入当前环境需要的入口：

| 子路径 | 主要导出 | 适用环境 |
| --- | --- | --- |
| `@eihrteam/xml-lsp` / `./language-service` | `createXmlLanguageService`、`schemaInfo` | Node.js、浏览器主线程、Worker、Agent 工具 |
| `@eihrteam/xml-lsp/server` | `registerServer` | 自定义 LSP transport 宿主 |
| `@eihrteam/xml-lsp/node` | `startNodeServer` | Node.js stdio 进程 |
| `@eihrteam/xml-lsp/browser` | `startBrowserServer` | Dedicated Worker 全局上下文 |
| `@eihrteam/xml-lsp/worker` | Module Worker 入口脚本 | 浏览器同源静态资源目录 |
| `@eihrteam/xml-lsp/browser-client` | `connectBrowserClient` | 无编辑器的浏览器 Worker 客户端 |
| `@eihrteam/xml-lsp/monaco` | `createMonacoClient` | Monaco Editor 宿主 |
| `@eihrteam/xml-lsp/ace` | `createAceClient` | Ace Editor 宿主 |

安装包后同时提供命令行可执行文件 `skland-xml-language-server`，支持通过 `--stdio` 接入任意兼容 LSP 3.17 的桌面客户端：

```sh
skland-xml-language-server --stdio
```

## 与 `@eihrteam/xml` 及 XSD 的关系

三者在森空岛 Wiki XML 工具链中承担不同层次的职责：

- **`@eihrteam/xml`**：负责双向转换和最终事实校验，执行表格几何、对话起止顺序、字段内容等全部运行时规则。
- **XSD 1.0 Schema**：定义静态元素层级与允许属性，可用于 `xmllint` 等外部工具做离线校验。
- **`@eihrteam/xml-lsp`**：在构建期把 XSD 1.0 编译为状态机元数据，并在运行时串联语法层、Schema 层与 `@eihrteam/xml@1.0.0` 转换器，向编辑器和 Agent 提供增量、低延迟的交互体验。

## 另见

- [编辑器接入指南](../editor-integration/)：在 Monaco、Ace、VS Code 与 Chromium MV3 扩展中启用语言服务
- [语言服务与 Server API 参考](../api/)：查阅 `createXmlLanguageService`、`registerServer` 与客户端 API
- [架构、诊断范围与运行边界](../architecture-and-limits/)：了解三层诊断架构、安全预算与 `conversion-error`
- [XSD Schema 参考](../../schema/)：了解底层 XSD 1.0 规范与校验边界
- [Agent 接入指南](../../guides/agent-integration/)：在自动化 Agent 循环中使用语言服务诊断
