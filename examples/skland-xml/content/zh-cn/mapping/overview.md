---
title: 映射总览
description: 理解森空岛 Wiki XML 与官方展示态 Wiki JSON、提交态 JSON 之间的三向映射模型、ID 策略与语义等价边界。
order: 1
pageType: reference
---

`@eihrteam/xml` 将森空岛官方 Wiki JSON（展示态 `InfoRoot` / `InfoItem` 与提交态 `SubmitRoot`）和森空岛 Wiki XML 都映射到同一套内存模型 `DocumentModel`。本页概览顶层映射架构、三种序列化格式的对应关系以及往返转换时保留与重新生成的内容边界。

## 三向转换管线

所有格式互转都经过 `DocumentModel` 统一中转，不在 XML 与 JSON 之间直接做字符串拼装：

```mermaid
flowchart LR
    Info["展示态 JSON (InfoRoot / InfoItem)"] <--> Model["DocumentModel"]
    Submit["提交态 JSON (SubmitRoot)"] <--> Model
    Xml["森空岛 Wiki XML (<sklandDocument>)"] <--> Model
```

- **解析（Parse）**：将输入反序列化为 `DocumentModel`，同时校验语法、结构、受限枚举与表格/对话语义。
- **渲染（Render）**：将 `DocumentModel` 输出为规范缩进的 XML（4 空格）或 4 空格缩进的 JSON 字符串。

## 顶层结构对照

下表展示展示态 `InfoRoot`、提交态 `SubmitRoot` 与 XML `<sklandDocument>` 之间的顶层字段映射：

| 概念 | XML 路径 | 展示态 JSON (`InfoRoot`) | 提交态 JSON (`SubmitRoot`) |
| --- | --- | --- | --- |
| 条目 ID | `<itemId>` | `data.item.itemId` | `item.itemId` |
| 条目标题 | `<metainfo><name>` | `data.item.brief.name`（并同步 `data.item.name`） | `item.brief.name` |
| 封面图与展示开关 | `<metainfo><cover showInDetail>` | `data.item.brief.cover` 与 `disableCoverShowInDetail`（取反） | `item.brief.cover` 与 `disableCoverShowInDetail`（取反） |
| 分类列表 | `<metainfo><subTypes>` | `data.item.brief.subTypeList` | `item.brief.subTypeList` |
| 简介文档 | `<description>` | `data.item.brief.description`（文档对象） | `item.brief.description`（文档对象） |
| 章节组与组件 | `<chapters>` / `<chapter>` | `data.item.document.chapterGroup` + `widgetCommonMap` + `documentMap` | `item.document.chapterGroup` + `widgetCommonMap` + `documentMap` |
| 提交说明 | `<commitMsg>` | 无（展示态不携带） | `commitMsg` |
| 平台保留元信息 | `<publicMeta>` | 聚合 `infoRoot` / `item` / `brief` / `document.extraInfo` 的剩余键 | 按需透传非核心键 |

## ID 分配与复用策略

官方 Wiki JSON 对每个组件、子文档、块、列表项、表格行列与音频/对话节点都分配了随机或哈希 ID，而 XML 刻意隐去了这些仅用于图结构的内部 ID：

- **无 `referenceJson` 渲染**：转换器依据条目内容通过确定性 `IdFactory` 生成稳定的新 ID。同一份 XML 重复渲染得到的 JSON 完全一致。
- **传入 `referenceJson` 渲染**：转换器校验 `itemId` 相同后，按结构与内容签名优先复用原有组件、文档、块和表格 ID，仅对新增或改动的节点分配新 ID。
- **提交态与展示态的音频 `id` 差异**：展示态 JSON 的音频条目通常携带平台 `id`，提交态 `item/update` 的音频对象保留对应结构并由渲染器按目标格式补齐所需字段。

## 往返语义等价边界

XML 与 JSON 之间的往返转换保证[**语义等价**](../../glossary/semantic-equivalence/)，而非原始字节完全一致。以下细节在往返后可能发生变化：

- **内部节点 ID**：未传入 `referenceJson` 时重新生成确定性 ID。
- **空白与规范化写法**：XML 统一输出为 4 空格缩进；`<br/>` 规范化渲染为 `<br></br>`；`<img>` 始终输出完整的 `<id>` 与 `<format>`。
- **默认文本色**：JSON 中的默认文字色 `light_text_primary` 转 XML 时省略 `<color>` 包装，转回 JSON 时恢复默认色。
- **`<publicMeta>` 键顺序**：经 JSON 解析与序列化后保持对象键值等价，不保证原始文本中的空白或键顺序逐字节不变。

## 另见

- [元信息与 `<publicMeta>`](../metainfo-and-public-meta/)：查看 `<metainfo>`、`<commitMsg>` 与 `<publicMeta>` 的精确字段规则
- [章节与块级元素对照](../chapters-and-blocks/)：查看 `widgetCommonMap`、`blockMap`、表格与对话节点映射
- [行内元素与颜色映射表](../inlines-and-colors/)：查阅 20 种预设颜色与 3 种 `<entry>` 类型映射
- [`referenceJson` 术语](../../glossary/reference-json/)：了解参考 JSON 的用途与匹配原则
