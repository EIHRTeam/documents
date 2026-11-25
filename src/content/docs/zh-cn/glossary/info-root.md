---
title: InfoRoot 与 InfoItem
description: 森空岛 Wiki 公开条目读取模型（item/info）的两种 JSON 形态。
order: 6
pageType: glossary
---

**`InfoItem`** 是森空岛 Wiki `item/info` 接口中单个条目的核心 JSON 对象（包含 `itemId`、`brief` 与 `document`），而 **`InfoRoot`** 是在 `InfoItem` 外层包裹了 `data.item` 及响应元数据的完整响应对象。

`@eihrteam/xml` 的 `wikiJsonToXml()`、`parseWikiJson()` 以及 `convert()`（`from: "wiki-json"`）均可直接接受 `InfoItem` 或 `InfoRoot`。反向渲染时，`xmlToWikiJson()` 默认输出 `InfoItem`，传入 `{ wrapInfoRoot: true }` 后会输出包含 `data.item` 的 `InfoRoot`。

## 另见

- [`submit-json`（`SubmitRoot`）](../submit-json/)
- [JSON 与 XML 对照总览](../../mapping/overview/)
- [`convert()` 与转换函数](../../package/convert/)
