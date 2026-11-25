---
title: 什么是森空岛 Wiki XML
description: 了解森空岛 Wiki XML 的设计目标、相比原始 Wiki JSON 的体积实测数据以及完整工具链边界。
order: 1
pageType: guide
---

森空岛 Wiki XML 是一种面向人类阅读、手写与版本控制审阅的森空岛 Wiki 条目文档格式。它将原本高度嵌套、充满随机 ID 引用的森空岛 Wiki JSON 映射为层次直观的 `<sklandDocument>` XML，并由 `@eihrteam/xml` 本地完成双向转换。

## 目标与前置

阅读本页不需要任何工具安装。读完后，你将了解森空岛 Wiki XML 解决的问题、与原始 JSON 的体积实测对比，以及整套工具链（转换器、XSD Schema、LSP 语言服务与在线 Playground）各自的职责边界。

## 为什么使用 XML 而不是直接编辑 JSON

森空岛 Wiki 原始接口（`item/info` 与 `item/update`）采用基于扁平映射表的 JSON 结构：章节存放在 `widgetCommonMap`，正文拆散在 `documentMap` 和 `blockMap`，表格的行列和单元格需要手动维护 `rowIds`、`columnIds` 与 `rowId_columnId` 键。这种结构适合前端编辑器状态管理，但直接用于人工编写、Git Diff 审查或大语言模型生成时噪声极高。

森空岛 Wiki XML 通过树形标记隐藏内部 ID 索引，让编辑者只需关注内容与结构：

- **显著减小体积与行数**：相比原始 Wiki JSON，迁移至 XML 最高可节省约 90% 的存储空间与代码行数。
- **易于 diff 与审阅**：每个章节、段落、表格行与对话发言对应直观的文本行，修改一处正文不再牵连数十行 JSON 键。
- **确定性转换与 ID 复用**：在未提供参考文件时，转换器根据文档内容确定性地分配 ID；提供 [`referenceJson`](../../glossary/reference-json/) 时，可尽量保留已有组件和块的原始 ID。

以下数据来自真实条目 **Item ID 7（Laevatain）** 在原始 Wiki JSON 与森空岛 Wiki XML 之间的体积与行数对比：

| 指标（Metric） | JSON | XML | 节省（Saved） | 节省比例（Saved %） | 剩余比例（Remaining） |
| --- | ---: | ---: | ---: | ---: | ---: |
| Raw size | 1,143,178 B | 280,040 B | 863,138 B（842.9 KiB） | **75.5%** | 24.5% |
| gzip -6（CDN 默认） | 110,428 B | 49,788 B | 60,640 B（59.2 KiB） | **54.9%** | 45.1% |
| gzip -9 | 106,105 B | 48,876 B | 57,229 B（55.9 KiB） | **53.9%** | 46.1% |
| zstd -3（CDN 默认） | 93,888 B | 50,433 B | 43,455 B（42.4 KiB） | **46.3%** | 53.7% |
| zstd -19 | 78,724 B | 42,983 B | 35,741 B（34.9 KiB） | **45.4%** | 45.4% |
| Lines | 35,330 | 4,426 | 30,904 | **87.5%** | 12.5% |

## 生态组件与边界

整套工具链完全在本地运行，**不包含任何网络请求、签名、认证或 API 重放功能**，由四个协同组件构成：

- **`@eihrteam/xml`（转换器与 CLI）**：在 `InfoRoot`/`InfoItem`、`SubmitRoot` 与 `<sklandDocument>` XML 之间执行本地解析、校验与双向转换，运行于 Node.js 与现代浏览器。
- **`@eihrteam/xml-lsp`（语言服务）**：基于 Language Server Protocol 3.17，为 Monaco、Ace、VS Code 与 Chromium MV3 提供实时诊断、补全、悬停文档、安全格式化与快速修复。
- **XSD 1.0 Schema**：形式化声明允许的元素、属性与嵌套规则，供支持 XSD 的编辑器与 `xmllint` 静态校验。
- **在线 Playground**：纯浏览器端交互沙箱，无需本地安装即可测试 XML 与 Wiki JSON 互转。

## 验证结果

了解格式定位后，你可以根据角色选择对应的验证路径：

- 编辑者可以直接打开[在线 Playground](../playground/)，尝试把内置示例转为 Wiki JSON。
- 开发者可以运行 `npx --yes --package=@eihrteam/xml@1.0.0 xml --help` 确认 CLI 可用。

## 下一步

- [快速上手](../quick-start/)：从零编写并转换你的第一份森空岛 Wiki XML 条目
- [XML 元素概览](../../elements/overview/)：查阅全部元素目录与属性取值策略
- [Language Server Protocol 概览](../../lsp/overview/)：在编辑器中启用补全、诊断与格式化
- [语义等价（Semantic Equivalence）](../../glossary/semantic-equivalence/)：了解往返转换的一致性承诺
