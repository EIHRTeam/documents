---
title: 环引用与参考 JSON 错误
description: 排查 @eihrteam/xml 在块或行内环引用、referenceJson 条目 ID 不匹配以及重复固定视频块 ID 时抛出的错误。
order: 7
pageType: error
---

当输入的 JSON 或内存中的 `DocumentModel` 存在循环引用、渲染时提供的 `referenceJson` 属于另一个条目，或 ID 分配器检测到重复的固定视频块 ID 时，转换器会抛出 `XmlWikiConversionError` 以避免死循环或错误复用 ID。

## 类别总览

| 错误消息模式 | 错误类型 | 触发阶段 |
| --- | --- | --- |
| `Cyclic JSON block reference '<blockId>'.` | `XmlWikiConversionError` | JSON 解析 |
| `Cyclic block reference.` | `XmlWikiConversionError` | 模型校验 |
| `Cyclic inline reference.` | `XmlWikiConversionError` | 模型校验 |
| `referenceJson itemId does not match the rendered itemId.` | `XmlWikiConversionError` | JSON 渲染（ID 复用） |
| `Duplicate fixed video block ID '<id>'.` | `XmlWikiConversionError` | JSON 渲染（ID 分配） |

## 环引用错误（`Cyclic JSON block reference` / `Cyclic block reference` / `Cyclic inline reference`）

- **错误类型**：`XmlWikiConversionError`
- **问题原因**：
  - `Cyclic JSON block reference '<blockId>'.`：Wiki JSON 的 `blockMap` 中，某个容器块（例如 `quote`、`list` 或 `table` 单元格）的 `childIds` 直接或间接引用了自身或其祖先块 ID，形成有向环。
  - `Cyclic block reference.` 与 `Cyclic inline reference.`：通过编程方式修改 `DocumentModel` 时，把同一个 `Block` 对象或 `Inline[]` 数组循环挂载到了自身的子孙节点中（例如 `<annotation>` 的 `content` 指回包含它的段落块）。
- **修复方式**：检查 JSON 中报错 `blockId` 的 `childIds` 链路并切断循环引用；构造 `DocumentModel` 时始终使用独立的块与行内数组实例，不要复用祖先引用。

## `referenceJson itemId does not match the rendered itemId.`

- **错误类型**：`XmlWikiConversionError`
- **问题原因**：调用 `xmlToWikiJson()`、`xmlToSubmitJson()`、`renderWikiJson()` 或 `renderSubmitJson()` 并传入 `options.referenceJson` 时，待渲染文档的 `<itemId>` 与 `referenceJson` 中的条目 ID 不一致。转换器拒绝跨条目复用 ID，以防止把条目 A 的组件 ID 误写进条目 B。

错误写法：

```ts
// xml 中的 <itemId> 是 "102"，但 referenceJson 属于条目 "101"
xmlToSubmitJson(xmlForItem102, {
  referenceJson: originalSubmitJsonForItem101,
});
```

修正写法：确保传入的 `referenceJson` 与当前 XML 属于同一个 `itemId`，或者在新建条目时不传 `referenceJson`。

```ts
xmlToSubmitJson(xmlForItem102, {
  referenceJson: originalSubmitJsonForItem102,
});
```

## `Duplicate fixed video block ID '<id>'.`

- **错误类型**：`XmlWikiConversionError`
- **问题原因**：在同一文档作用域的渲染过程中，ID 分配器尝试重复占用已被保留的固定视频块 ID（`claimVideoBlockId()` 在同一作用域检测到重复声明）。通常只会在异常构造的参考 JSON 或内部复用映射出现同文档重复视频 ID 时触发。
- **修复方式**：检查传入的 `referenceJson` 中是否存在损坏的重复 `blockMap` 键，或在排除问题时暂时省略 `referenceJson` 让转换器重新生成确定性 ID。

## 另见

- [`referenceJson` 术语](../../glossary/reference-json/)：了解参考 JSON 的匹配和 ID 复用机制
- [`itemId` 术语](../../glossary/item-id/)：了解条目 ID 在文档与接口中的作用
- [从 JSON 迁移到 XML](../../guides/migrate-from-json/)：了解保留并正确传递 `referenceJson` 的流程
- [API、批量与杂项错误](../api-and-batch/)：排查函数参数与批量转换异常
