---
title: 元信息与 <publicMeta>
description: 详述 <itemId>、<metainfo>、<commitMsg> 与 <publicMeta> 在展示态 InfoRoot 和提交态 SubmitRoot 中的字段映射与保留规则。
order: 2
pageType: reference
---

条目的非正文信息主要分布在 `<itemId>`、`<metainfo>`、`<commitMsg>` 与 `<publicMeta>` 四个顶层区域中。本页列出它们与官方 JSON 字段的一一对应关系，以及 `<publicMeta>` 收集与回填平台保留字段的具体行为。

## `<itemId>` 与 `<metainfo>` 映射表

| XML 路径 | JSON 路径（位于 `item` 内） | 类型与转换说明 |
| --- | --- | --- |
| `<itemId>` | `item.itemId` | 字符串，直接原样映射 |
| `<metainfo><name>` | `item.brief.name` | 字符串；渲染展示态 JSON 时同时同步写入 `item.name` |
| `<metainfo><cover>` 文本 | `item.brief.cover` | 封面图片 URL 字符串，可为空字符串 |
| `<metainfo><cover showInDetail="...">` | `item.brief.disableCoverShowInDetail` | **布尔取反**：`showInDetail="true"` 对应 `false`；`showInDetail="false"` 或省略对应 `true` |
| `<metainfo><subTypes><subType id="...">value</subType>` | `item.brief.subTypeList[]` | 每项映射为 `{ subTypeId: id, value }` |
| `<commitMsg>` | 提交态顶层 `commitMsg` | 仅参与提交态 JSON（`SubmitRoot`）；展示态 `InfoRoot` 不输出此字段 |

<Callout type="info" title="cover 展示开关的语义反转">
官方 JSON 使用否定命名的布尔字段 `disableCoverShowInDetail`，而 XML 使用更直观的肯定属性 `showInDetail`。转换器在双向转换时自动完成逻辑取反，撰写 XML 时按字面含义填写即可。
</Callout>

## `<publicMeta>` 的提取与回填机制

森空岛官方 `item/info` 接口除了正文内容外，还会返回许多与编辑正文无关的元数据（例如信封字段、更新时间、审核状态、关联信息 `associate`、`composite` 或 `document.extraInfo` 中的扩展字段）。为了让 XML 保持简洁同时不丢失这些字段，转换器将它们统一收拢进 `<publicMeta>`。

### JSON 转 XML 时的提取规则

解析展示态 `InfoRoot` 或 `InfoItem` 时，转换器按层级剥离已由专用 XML 元素表达的核心键，将其余键分别归入四个容器：

- **`infoRoot`**：从 `InfoRoot` 顶层排除 `data` 后剩余的信封键（如 `code`、`message`、`timestamp`）。
- **`item`**：从 `data.item` 中排除 `itemId`、`brief`、`document` 后剩余的键（如 `status`、`mainTypeId`、`subTypeId` 等）。
- **`brief`**：从 `item.brief` 中排除 `name`、`cover`、`disableCoverShowInDetail`、`subTypeList`、`description` 后剩余的键（如 `associate`、`composite`）。
- **`documentExtraInfo`**：来自 `item.document.extraInfo` 的扩展字段。

如果四个容器都为空对象，渲染 XML 时会直接省略 `<publicMeta>` 元素。

### XML 转 JSON 时的回填规则

解析 XML 的 `<publicMeta>` 时，内容必须是合法的 JSON 对象：

- 如果对象中包含嵌套的 `infoRoot` / `item` / `brief` / `documentExtraInfo` 结构，转换器按层级还原到对应的 JSON 位置；如果对象是平铺键集合（不含上述分层键），则会作为 `item` 级保留字段还原。
- 渲染展示态 JSON 时，若未在 `<publicMeta>` 中提供 `brief.associate`、`brief.composite` 或 `document.extraInfo.composite`，渲染器会补齐默认值（`associate: null`、`composite: null` 与 `extraInfo.composite: ""`）。
- 渲染展示态 JSON 时，可以通过 `RenderWikiJsonOptions.envelope` 显式覆盖顶层信封字段；传入的 `envelope` 优先级高于 `<publicMeta>` 中保存的 `infoRoot` 字段。

## 示例

以下片段展示了带 `<publicMeta>` 的 XML 与还原后的 `InfoRoot` 关键字段对应关系：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>501</itemId>
    <metainfo>
        <name>元信息映射示例</name>
        <cover showInDetail="true">https://example.com/cover.png</cover>
        <subTypes>
            <subType id="101">201</subType>
        </subTypes>
    </metainfo>
    <commitMsg>更新分类与封面设置</commitMsg>
    <publicMeta>{"item": {"status": 1}}</publicMeta>
    <description/>
</sklandDocument>
```

渲染为展示态 JSON 时，`brief.disableCoverShowInDetail` 为 `false`，`item.status` 保留为 `1`，`commitMsg` 不会出现在展示态输出中；渲染为提交态 JSON 时，顶层输出 `"commitMsg": "更新分类与封面设置"`。

## 另见

- [`<metainfo>` 条目元信息](../../elements/metainfo/)：查阅元信息元素属性与技术摘要
- [`publicMeta` 术语](../../glossary/public-meta/)：查看概念定义
- [映射总览](../overview/)：回顾整体三向映射模型
- [XML 语法与文档结构错误](../../errors/xml-syntax-and-structure/)：排查 `<publicMeta>` JSON 语法与类型错误
