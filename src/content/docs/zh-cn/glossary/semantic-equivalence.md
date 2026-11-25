---
title: 语义等价（Semantic Equivalence）
description: 经往返转换后文档的内容结构与业务含义保持一致，但不要求输出文本逐字节相同。
order: 10
pageType: glossary
---

**语义等价（semantic equivalence）**是 `@eihrteam/xml` 双向转换的设计目标：将一份条目在 Wiki JSON 与 XML 之间往返转换后，得到的中间文档模型（`DocumentModel`）与页面呈现语义一致，但不承诺输出字符串逐字节完全相同。

造成字节差异的常见原因包括：渲染 XML 时会统一使用 4 空格缩进并补全 `<img>` 的 `<id>` 与 `<format>`；渲染 JSON 时会重新生成或按 [`referenceJson`](../reference-json/) 复用内部 ID；`<publicMeta>` 中内嵌 JSON 对象的键顺序也可能发生变化；段落空白与首尾空行会按规范化规则收敛。

## 另见

- [JSON 与 XML 对照总览](../../mapping/overview/)
- [从 JSON 迁移](../../guides/migrate-from-json/)
- [`publicMeta`](../public-meta/)
