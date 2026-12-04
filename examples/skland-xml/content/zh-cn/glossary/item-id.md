---
title: itemId
description: 条目在森空岛 Wiki 系统中的唯一数字字符串标识符。
order: 1
pageType: glossary
---

**`itemId`** 是森空岛 Wiki 系统中用于唯一标识单个条目的字符串编号。在 XML 中它通过根元素下的 `<itemId>` 元素表示，在 Wiki JSON 中对应 `item.itemId`。

转换器在解析 XML 时会对 `<itemId>` 的文本内容做空白折叠与首尾裁剪，因此换行与缩进不会改变条目编号。使用 [`referenceJson`](../reference-json/) 复用组件 ID 时，目标条目与参考 JSON 的 `itemId` 必须完全一致，否则转换器会抛出 `XmlWikiConversionError`。

## 另见

- [`<sklandDocument>` 与顶层元信息](../../elements/document-root/)
- [条目元信息与 `<publicMeta>` 对照](../../mapping/metainfo-and-public-meta/)
- [`referenceJson`](../reference-json/)
