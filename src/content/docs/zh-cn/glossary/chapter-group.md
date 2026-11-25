---
title: 章节组（chapterGroup）
description: 将多个相关章节聚合在一起的顶层分组容器。
order: 3
pageType: glossary
---

**章节组（chapter group）**是森空岛 Wiki 条目中用于组织多个同主题章节的顶层容器。在 XML 中它对应 `<sklandDocument>` 下的 `<chapters>` 元素，在 Wiki JSON 中对应 `item.document.chapterGroup` 数组中的每一项。

每个 `<chapters>` 元素必须携带 `name` 属性作为分组标题，其内部可以包含零个或多个 `<chapter>` 子元素。一篇条目可以包含任意数量的 `<chapters>` 元素，它们按文档出现顺序渲染为 JSON 中的分组列表。

## 另见

- [章节与通用选项卡](../../elements/chapters-and-tabs/)
- [章节（`chapter`）](../chapter/)
- [章节与块级元素对照](../../mapping/chapters-and-blocks/)
