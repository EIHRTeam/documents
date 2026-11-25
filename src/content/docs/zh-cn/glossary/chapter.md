---
title: 章节（chapter）
description: 森空岛 Wiki 条目中承载独立内容组件的基本单元。
order: 4
pageType: glossary
---

**章节（chapter）**是[章节组](../chapter-group/)内的独立内容模块，对应 XML 中的 `<chapter>` 元素与 Wiki JSON 中 `chapterGroup[*].widgets` 引用的一条 `widgetCommonMap` 记录。

每个章节都必须具有 `name` 属性，并可通过 `size` 属性声明展示尺寸。按照模式属性的不同，章节分为四种互斥形态：默认通用章节（正文或通用[选项卡](../tab/)）、简单表格章节（`table="true"`）、音频章节（`audio="true"`）以及对话章节（`dialog="true"`）。

## 另见

- [章节与通用选项卡](../../elements/chapters-and-tabs/)
- [编写章节与选项卡](../../guides/chapters-and-tabs/)
- [章节组（`chapterGroup`）](../chapter-group/)
- [选项卡（`tab`）](../tab/)
