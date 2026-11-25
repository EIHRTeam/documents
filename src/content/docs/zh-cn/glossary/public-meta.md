---
title: publicMeta
description: 保存森空岛 Wiki 正式页非正文元数据的 JSON 对象容器。
order: 2
pageType: glossary
---

**`publicMeta`** 是森空岛 Wiki XML 中用于保存正式页额外元数据的顶层元素 `<publicMeta>`，内部承载一个 JSON 对象字符串，用于保留正文模型未直接建模的公开字段。

将 Wiki JSON 转为 XML 时，转换器会把 `InfoRoot` 的外层信封字段、`item` 上的 `lang`、`status`、`tagIds`、`createdUser`、`lastUpdatedUser`、`publishedAtTs`、`mainType`、`subType` 等字段、`brief` 的额外字段以及 `document.extraInfo` 归入 `infoRoot`、`item`、`brief`、`documentExtraInfo` 四个键并序列化进 `<publicMeta>`。重新渲染为 JSON 时，这些字段会还原到对应层级，同时忽略内嵌的 `commitMsg` 和 `disableCoverShowInDetail`。

## 另见

- [`<sklandDocument>` 与顶层元信息](../../elements/document-root/)
- [条目元信息与 `<publicMeta>` 对照](../../mapping/metainfo-and-public-meta/)
- [透传（Pass-through）](../pass-through/)
