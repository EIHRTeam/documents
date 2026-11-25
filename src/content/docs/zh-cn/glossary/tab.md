---
title: 选项卡（tab）
description: 在通用章节或音频章节中切换多组同级内容的子面板元素。
order: 5
pageType: glossary
---

**选项卡（tab）**是[章节](../chapter/)内部用于分组切换内容的面板，对应 XML 中的 `<tab>` 元素与 Wiki JSON 中 `widgetCommonMap[*].tabList` 及其关联的 `tabDataMap` 条目。

选项卡仅出现在两类章节中：通用章节中的 `<tab>` 可以包含 `<imgIntro>` 图片展示与混合块级正文；音频章节中的 `<tab>` 必须恰好包含一个 `<audios>` 列表，且不能与章节直属的 `<audios>` 混用。`<tab>` 支持可选的 `name` 和 `icon` 属性。

## 另见

- [章节与通用选项卡](../../elements/chapters-and-tabs/)
- [音频章节](../../elements/audio-chapter/)
- [编写章节与选项卡](../../guides/chapters-and-tabs/)
